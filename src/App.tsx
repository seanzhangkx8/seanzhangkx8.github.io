import { ArrowUpRight, House, MoveDownRight, X } from "lucide-react";
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import lakeImage from "../assets/img/west-lake.png";
import { WEST_LAKE_POEMS } from "./data/westLakePoems";
import { WEST_LAKE_POEM_MEANINGS_EN } from "./data/westLakePoemMeanings";
import {
  LANGUAGE_STORAGE_KEY,
  PLACE_COPY,
  UI_COPY,
  type Language,
  type PlaceCopy,
  type PlaceId,
} from "./localization";

type Point = { x: number; y: number };

type Place = {
  id: PlaceId;
  eyebrow: string;
  marker: Point;
  arrival: Point;
  image?: string;
  mask: string;
  labelSide?: "left" | "right";
  links: Array<{ label: string; href: string }>;
};

type LocalizedPlace = Place & PlaceCopy;

const places: Place[] = [
  {
    id: "about",
    eyebrow: "ABOUT",
    marker: { x: 56, y: 7 },
    arrival: { x: 57, y: 15 },
    mask: "/landmarks/baoshu.png",
    labelSide: "right",
    links: [],
  },
  {
    id: "work",
    eyebrow: "WORK",
    marker: { x: 33, y: 35 },
    arrival: { x: 39, y: 43 },
    image: "/landmarks/hehua-v2.png",
    mask: "/landmarks/hehua.png",
    labelSide: "left",
    links: [
      { label: "ConvoKit", href: "https://convokit.cornell.edu/" },
      { label: "GitHub", href: "https://github.com/seanzhangkx8" },
    ],
  },
  {
    id: "archive",
    eyebrow: "ARCHIVE",
    marker: { x: 56, y: 66 },
    arrival: { x: 63, y: 72 },
    image: "/landmarks/santan-v2.png",
    mask: "/landmarks/santan.png",
    labelSide: "right",
    links: [
      { label: "Paper 01", href: "https://aclanthology.org/2025.findings-emnlp.1327/" },
      { label: "Paper 02", href: "https://doi.org/10.1145/3757511" },
    ],
  },
  {
    id: "contact",
    eyebrow: "CONTACT",
    marker: { x: 88, y: 26 },
    arrival: { x: 80, y: 35 },
    image: "/landmarks/ting-v2.png",
    mask: "/landmarks/ting.png",
    labelSide: "left",
    links: [
      { label: "GitHub", href: "https://github.com/seanzhangkx8/seanzhangkx8" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/seanzhangkx" },
    ],
  },
];

const START_POSITION: Point = { x: 55, y: 84 };
const MASK_SIZE = 256;
const ROUTE_GRID_SIZE = 64;
const FISH_WATER_MARGIN = 3.6;
type ArrivalEvent = { id: Place["id"]; sequence: number };
type WestLakePoemItem = (typeof WEST_LAKE_POEMS)[number];
type PoemReading = { poem: WestLakePoemItem; sequence: number };
type Fish = {
  id: number;
  path: [Point, Point, Point];
  duration: number;
  angle: number;
  scale: number;
  tone: 0 | 1 | 2;
};

function readStoredLanguage(): Language {
  if (typeof window === "undefined") return "zh";
  try {
    return window.localStorage.getItem(LANGUAGE_STORAGE_KEY) === "en" ? "en" : "zh";
  } catch {
    return "zh";
  }
}

function maskPixelIsWater(mask: ImageData, x: number, y: number) {
  if (x < 0 || y < 0 || x > MASK_SIZE - 1 || y > MASK_SIZE - 1) return false;
  const px = Math.round(x);
  const py = Math.round(y);
  const offset = (py * MASK_SIZE + px) * 4;
  const red = mask.data[offset];
  const green = mask.data[offset + 1];
  const blue = mask.data[offset + 2];
  const alpha = mask.data[offset + 3];
  return alpha > 24 && red < 180 && green > 130 && blue > 130;
}

function maskPointIsWater(mask: ImageData, point: Point) {
  if (point.x < 0 || point.x > 100 || point.y < 0 || point.y > 100) return false;
  return maskPixelIsWater(mask, (point.x / 100) * (MASK_SIZE - 1), (point.y / 100) * (MASK_SIZE - 1));
}

function maskPointHasWaterMargin(mask: ImageData, point: Point, marginPercent: number) {
  if (!maskPointIsWater(mask, point)) return false;
  const centerX = (point.x / 100) * (MASK_SIZE - 1);
  const centerY = (point.y / 100) * (MASK_SIZE - 1);
  const radius = (marginPercent / 100) * (MASK_SIZE - 1);
  const pixelRadius = Math.ceil(radius);
  for (let dy = -pixelRadius; dy <= pixelRadius; dy += 1) {
    for (let dx = -pixelRadius; dx <= pixelRadius; dx += 1) {
      if (dx * dx + dy * dy > radius * radius) continue;
      if (!maskPixelIsWater(mask, centerX + dx, centerY + dy)) return false;
    }
  }
  return true;
}

function routeGeometry(from: Point, to: Point) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  return {
    distance: Math.hypot(dx, dy),
    angle: Math.atan2(dy, dx) * (180 / Math.PI),
  };
}

function directionalPlaceIndex(currentIndex: number, key: string) {
  const current = places[currentIndex];
  const direction = key === "ArrowRight"
    ? { x: 1, y: 0 }
    : key === "ArrowLeft"
      ? { x: -1, y: 0 }
      : key === "ArrowDown"
        ? { x: 0, y: 1 }
        : { x: 0, y: -1 };

  const candidates = places
    .map((place, index) => {
      const dx = place.marker.x - current.marker.x;
      const dy = place.marker.y - current.marker.y;
      const forward = dx * direction.x + dy * direction.y;
      const sideways = Math.abs(dx * direction.y - dy * direction.x);
      return { index, forward, score: forward + sideways * 1.6 };
    })
    .filter((candidate) => candidate.index !== currentIndex && candidate.forward > 0)
    .sort((a, b) => a.score - b.score);

  return candidates[0]?.index ?? currentIndex;
}

function segmentStaysOnWater(from: Point, to: Point, isWater: (point: Point) => boolean) {
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  const steps = Math.max(1, Math.ceil(distance * 1.8));
  for (let index = 0; index <= steps; index += 1) {
    const ratio = index / steps;
    if (!isWater({ x: from.x + (to.x - from.x) * ratio, y: from.y + (to.y - from.y) * ratio })) return false;
  }
  return true;
}

function buildWaterRoute(from: Point, to: Point, isWater: (point: Point) => boolean) {
  if (segmentStaysOnWater(from, to, isWater)) return [from, to];

  const cellPoint = (index: number): Point => ({
    x: ((index % ROUTE_GRID_SIZE) + 0.5) * (100 / ROUTE_GRID_SIZE),
    y: (Math.floor(index / ROUTE_GRID_SIZE) + 0.5) * (100 / ROUTE_GRID_SIZE),
  });
  const pointCell = (point: Point) => {
    const x = Math.min(ROUTE_GRID_SIZE - 1, Math.max(0, Math.floor((point.x / 100) * ROUTE_GRID_SIZE)));
    const y = Math.min(ROUTE_GRID_SIZE - 1, Math.max(0, Math.floor((point.y / 100) * ROUTE_GRID_SIZE)));
    return y * ROUTE_GRID_SIZE + x;
  };
  const walkable = (index: number) => isWater(cellPoint(index));
  const start = pointCell(from);
  const goal = pointCell(to);
  const total = ROUTE_GRID_SIZE * ROUTE_GRID_SIZE;
  const previous = new Int32Array(total);
  previous.fill(-1);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;
  queue[tail++] = start;
  previous[start] = start;
  const directions = [
    [-1, 0], [1, 0], [0, -1], [0, 1],
    [-1, -1], [1, -1], [-1, 1], [1, 1],
  ];

  while (head < tail && previous[goal] === -1) {
    const current = queue[head++];
    const currentX = current % ROUTE_GRID_SIZE;
    const currentY = Math.floor(current / ROUTE_GRID_SIZE);
    for (const [dx, dy] of directions) {
      const nextX = currentX + dx;
      const nextY = currentY + dy;
      if (nextX < 0 || nextY < 0 || nextX >= ROUTE_GRID_SIZE || nextY >= ROUTE_GRID_SIZE) continue;
      const next = nextY * ROUTE_GRID_SIZE + nextX;
      if (previous[next] !== -1 || !walkable(next)) continue;
      if (dx !== 0 && dy !== 0) {
        const horizontal = currentY * ROUTE_GRID_SIZE + nextX;
        const vertical = nextY * ROUTE_GRID_SIZE + currentX;
        if (!walkable(horizontal) || !walkable(vertical)) continue;
      }
      previous[next] = current;
      queue[tail++] = next;
    }
  }

  if (previous[goal] === -1) return [from];
  const cells: number[] = [];
  let cursor = goal;
  while (cursor !== start) {
    cells.push(cursor);
    cursor = previous[cursor];
  }
  cells.push(start);
  cells.reverse();

  const raw = [from, ...cells.slice(1, -1).map(cellPoint), to];
  const simplified = [raw[0]];
  let anchor = 0;
  while (anchor < raw.length - 1) {
    let next = raw.length - 1;
    while (next > anchor + 1 && !segmentStaysOnWater(raw[anchor], raw[next], isWater)) next -= 1;
    simplified.push(raw[next]);
    anchor = next;
  }
  return simplified;
}

function routeDuration(points: Point[]) {
  const distance = points.slice(1).reduce((sum, point, index) => sum + routeGeometry(points[index], point).distance, 0);
  return Math.min(1.35, Math.max(0.48, distance / 55));
}

function routeTimes(points: Point[]) {
  const lengths = points.slice(1).map((point, index) => routeGeometry(points[index], point).distance);
  const total = lengths.reduce((sum, length) => sum + length, 0) || 1;
  let elapsed = 0;
  return [0, ...lengths.map((length) => {
    elapsed += length;
    return elapsed / total;
  })];
}

function RouteLine({ points, duration }: { points: Point[]; duration: number }) {
  return (
    <motion.div
      aria-hidden="true"
      className="route-layer"
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 0.62, 0.3] }}
      exit={{ opacity: 0 }}
      transition={{ duration }}
    >
      {points.slice(1).map((point, index) => {
        const from = points[index];
        const { distance, angle } = routeGeometry(from, point);
        return (
          <motion.span
            key={`${from.x}-${from.y}-${point.x}-${point.y}`}
            className="route-line"
            style={{ left: `${from.x}%`, top: `${from.y}%`, width: `${distance}%`, rotate: `${angle}deg` }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: Math.max(0.2, duration / points.length), delay: index * 0.05 }}
          />
        );
      })}
    </motion.div>
  );
}

function Boat({
  position,
  route,
  duration,
  moving,
  facing,
}: {
  position: Point;
  route: Point[] | null;
  duration: number;
  moving: boolean;
  facing: 1 | -1;
}) {
  const points = moving && route && route.length > 1 ? route : [position];
  const [segmentFacing, setSegmentFacing] = useState<1 | -1>(facing);

  useEffect(() => {
    if (!moving || !route || route.length < 2) {
      setSegmentFacing(facing);
      return;
    }

    const times = routeTimes(route);
    const facings: Array<1 | -1> = [];
    let currentFacing = facing;
    for (let index = 0; index < route.length - 1; index += 1) {
      const dx = route[index + 1].x - route[index].x;
      if (Math.abs(dx) > 0.08) currentFacing = dx > 0 ? 1 : -1;
      facings.push(currentFacing);
    }

    setSegmentFacing(facings[0]);
    const timers: number[] = [];
    for (let index = 1; index < facings.length; index += 1) {
      if (facings[index] === facings[index - 1]) continue;
      timers.push(window.setTimeout(
        () => setSegmentFacing(facings[index]),
        times[index] * duration * 1000,
      ));
    }
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [duration, facing, moving, route]);

  return (
    <motion.div
      className="boat-track"
      aria-hidden="true"
      animate={{ left: points.map((point) => `${point.x}%`), top: points.map((point) => `${point.y}%`) }}
      transition={{ duration: moving ? duration : 0.18, ease: "linear", times: points.length > 1 ? routeTimes(points) : undefined }}
    >
      <motion.span className="boat-facing" animate={{ scaleX: segmentFacing }} transition={{ duration: 0 }}>
        <span className={`boat ${moving ? "is-moving" : ""}`}>
          <span className="boat__wake boat__wake--near" />
          <span className="boat__wake boat__wake--far" />
          <span className="boat__oar" />
          <span className="boat__hull" />
          <span className="boat__rail" />
          <span className="boat__canopy" />
          <span className="boat__boatman" />
        </span>
      </motion.span>
    </motion.div>
  );
}

function LakeFish({ fish, onComplete }: { fish: Fish; onComplete: () => void }) {
  const [start, middle, end] = fish.path;
  const fadePoint = {
    x: middle.x + (end.x - middle.x) * 0.68,
    y: middle.y + (end.y - middle.y) * 0.68,
  };
  return (
    <motion.span
      className="lake-fish-track"
      initial={{ left: `${start.x}%`, top: `${start.y}%`, opacity: 0 }}
      animate={{
        left: [`${start.x}%`, `${middle.x}%`, `${fadePoint.x}%`, `${end.x}%`],
        top: [`${start.y}%`, `${middle.y}%`, `${fadePoint.y}%`, `${end.y}%`],
        opacity: [0, 0.62, 0.54, 0],
      }}
      transition={{ duration: fish.duration, ease: "linear", times: [0, 0.4, 0.84, 1] }}
      onAnimationComplete={onComplete}
    >
      <span
        className={`lake-fish lake-fish--tone-${fish.tone}`}
        style={{ transform: `translate(-50%, -50%) rotate(${fish.angle}deg) scale(${fish.scale})` }}
      >
        <span className="lake-fish__body" />
        <span className="lake-fish__tail" />
      </span>
    </motion.span>
  );
}

function ArrivalEffect({ event, reducedMotion }: { event: ArrivalEvent; reducedMotion: boolean }) {
  const place = places.find((candidate) => candidate.id === event.id)!;

  const themedEffect = event.id === "about" ? (
    <>
      <span className="arrival-beam" />
      <span className="arrival-orbit arrival-orbit--one" />
      <span className="arrival-orbit arrival-orbit--two" />
    </>
  ) : event.id === "work" ? (
    <>
      <span className="arrival-bloom-ring" />
      <span className="arrival-petal arrival-petal--one" />
      <span className="arrival-petal arrival-petal--two" />
      <span className="arrival-petal arrival-petal--three" />
    </>
  ) : event.id === "archive" ? (
    <>
      <span className="arrival-moon-ring arrival-moon-ring--one" />
      <span className="arrival-moon-ring arrival-moon-ring--two" />
      <span className="arrival-moon-ring arrival-moon-ring--three" />
      <span className="arrival-reflection" />
    </>
  ) : (
    <>
      <span className="arrival-pavilion-halo" />
      <span className="arrival-lantern arrival-lantern--one" />
      <span className="arrival-lantern arrival-lantern--two" />
      <span className="arrival-lantern arrival-lantern--three" />
    </>
  );

  return (
    <div className={`arrival-effect arrival-effect--${event.id} ${reducedMotion ? "is-reduced" : ""}`} aria-hidden="true">
      <span
        className="arrival-effect__dock"
        style={{ left: `${place.arrival.x}%`, top: `${place.arrival.y}%` }}
      />
      <span
        className="arrival-effect__landmark"
        style={{ left: `${place.marker.x}%`, top: `${place.marker.y}%` }}
      >
        {reducedMotion ? <span className="arrival-static" /> : themedEffect}
      </span>
    </div>
  );
}

function PlaceHotspot({
  place,
  index,
  active,
  visited,
  buttonRef,
  onOpen,
  onHover,
  onNavigate,
  disabled,
  separator,
  visitedSuffix,
}: {
  place: LocalizedPlace;
  index: number;
  active: boolean;
  visited: boolean;
  buttonRef: (node: HTMLButtonElement | null) => void;
  onOpen: () => void;
  onHover: (id: Place["id"] | null) => void;
  onNavigate: (nextIndex: number) => void;
  disabled: boolean;
  separator: string;
  visitedSuffix: string;
}) {
  return (
    <button
      ref={buttonRef}
      type="button"
      disabled={disabled}
      className={`place-hotspot place-hotspot--${place.labelSide ?? "right"} ${active ? "is-active" : ""} ${visited ? "is-visited" : ""}`}
      style={{ left: `${place.marker.x}%`, top: `${place.marker.y}%` }}
      aria-label={`${place.landmark}${separator}${place.eyebrow}${visited ? visitedSuffix : ""}`}
      onClick={(event) => {
        event.stopPropagation();
        onOpen();
      }}
      onPointerEnter={() => onHover(place.id)}
      onPointerLeave={() => onHover(null)}
      onFocus={() => onHover(place.id)}
      onBlur={() => onHover(null)}
      onKeyDown={(event) => {
        if (!event.key.startsWith("Arrow")) return;
        event.preventDefault();
        onNavigate(directionalPlaceIndex(index, event.key));
      }}
    >
      <span className="place-hotspot__ring" />
      <span className="place-hotspot__dot" />
      <span className="place-hotspot__label">{place.mapLandmark}</span>
    </button>
  );
}

function Welcome({ onEnter, buttonRef }: { onEnter: () => void; buttonRef: React.RefCallback<HTMLButtonElement> }) {
  return (
    <motion.div
      key="welcome"
      className="welcome"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.45 }}
    >
      <h1>
        <span>Kaixiang</span>
        <span>Zhang</span>
      </h1>
      <button ref={buttonRef} type="button" className="enter-button" onClick={onEnter}>
        <span>ENTER</span>
      </button>
    </motion.div>
  );
}

function PlaceDetail({
  place,
  language,
  closeRef,
  onClose,
}: {
  place: LocalizedPlace;
  language: Language;
  closeRef: React.RefObject<HTMLButtonElement | null>;
  onClose: () => void;
}) {
  const copy = UI_COPY[language];

  return (
    <motion.aside
      key={place.id}
      className="place-detail"
      role="region"
      aria-labelledby={`place-title-${place.id}`}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="place-detail__topline">
        <p>{place.landmark} · {place.eyebrow}</p>
        <button ref={closeRef} type="button" onClick={onClose} aria-label={copy.closeLabel}>
          <X aria-hidden="true" />
        </button>
      </div>
      <h2 id={`place-title-${place.id}`} className={place.id === "about" ? "place-detail__journey-heading" : undefined}>
        {place.id === "about" ? (
          <span className="journey-title">
            <span className="journey-title__stop">{copy.journey.westLake}</span>
            <span className="journey-title__arrow">
              <span className="sr-only">{copy.journey.to}</span>
              <MoveDownRight aria-hidden="true" />
            </span>
            <span className="journey-title__stop">{copy.journey.cayugaLake}</span>
            <span className="journey-title__arrow">
              <span className="sr-only">{copy.journey.thenTo}</span>
              <MoveDownRight aria-hidden="true" />
            </span>
            <span className="journey-title__stop">{copy.journey.bay}</span>
          </span>
        ) : place.title}
      </h2>
      {place.text ? <p className="place-detail__copy">{place.text}</p> : null}
      {place.links.length > 0 ? (
        <nav className="place-detail__links" aria-label={copy.linksLabel(place.title)}>
          {place.links.map((link) => {
            const external = link.href.startsWith("http");
            return (
              <a key={link.label} href={link.href} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}>
                {link.label}
                {external ? <ArrowUpRight aria-hidden="true" /> : null}
              </a>
            );
          })}
        </nav>
      ) : null}
    </motion.aside>
  );
}

function LakePoemReading({
  poem,
  language,
  reducedMotion,
}: {
  poem: WestLakePoemItem;
  language: Language;
  reducedMotion: boolean;
}) {
  const meaningsEn = WEST_LAKE_POEM_MEANINGS_EN[poem.id];

  return (
    <motion.aside
      className={`poem-reading ${language === "en" ? "is-bilingual" : ""}`}
      role="region"
      aria-live="polite"
      aria-labelledby={`poem-title-${poem.id}`}
      initial={{ opacity: 0, y: reducedMotion ? 0 : 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: reducedMotion ? 0 : -8 }}
      transition={{ duration: reducedMotion ? 0 : 0.38, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="poem-reading__topline">
        <p>
          {UI_COPY[language].poemKicker} · <span lang="zh-CN">{poem.dynasty}</span>
        </p>
        <span lang="zh-CN">{poem.author}</span>
      </div>
      <h2 id={`poem-title-${poem.id}`} lang="zh-CN">{poem.title}</h2>
      <div className={`poem-reading__verses ${language === "en" ? "is-bilingual" : ""}`}>
        {poem.lines.map((line, index) => (
          <motion.div
            key={`${index}-${line}`}
            className="poem-reading__line"
            initial={{ opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: reducedMotion ? 0 : 0.42 + index * 0.62,
              duration: reducedMotion ? 0 : 0.46,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <p className="poem-reading__original" lang="zh-CN">{line}</p>
            {language === "en" ? (
              <p className="poem-reading__meaning" lang="en">{meaningsEn[index]}</p>
            ) : null}
          </motion.div>
        ))}
      </div>
    </motion.aside>
  );
}

export default function App() {
  const reducedMotion = useReducedMotion() ?? false;
  const [language, setLanguage] = useState<Language>(readStoredLanguage);
  const [entered, setEntered] = useState(false);
  const [hoveredId, setHoveredId] = useState<Place["id"] | null>(null);
  const [pendingId, setPendingId] = useState<Place["id"] | null>(null);
  const [selectedId, setSelectedId] = useState<Place["id"] | null>(null);
  const [visited, setVisited] = useState<Set<string>>(() => new Set());
  const [boatPosition, setBoatPosition] = useState<Point>(START_POSITION);
  const [route, setRoute] = useState<Point[] | null>(null);
  const [travelSeconds, setTravelSeconds] = useState(0.72);
  const [moving, setMoving] = useState(false);
  const [boatFacing, setBoatFacing] = useState<1 | -1>(1);
  const [hasExplored, setHasExplored] = useState(false);
  const [arrivalEvent, setArrivalEvent] = useState<ArrivalEvent | null>(null);
  const [maskReady, setMaskReady] = useState(false);
  const [fish, setFish] = useState<Fish[]>([]);
  const [poemReading, setPoemReading] = useState<PoemReading | null>(null);

  const maskRef = useRef<ImageData | null>(null);
  const safeWaterPointsRef = useRef<Point[]>([]);
  const markerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const restoreEnterFocusRef = useRef(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const arrivalTimerRef = useRef<number | null>(null);
  const arrivalEffectTimerRef = useRef<number | null>(null);
  const arrivalSequenceRef = useRef(0);
  const focusTimerRef = useRef<number | null>(null);
  const lastPlaceRef = useRef<Place["id"] | null>(null);
  const fishIdRef = useRef(0);
  const fishGenerationRef = useRef(0);
  const poemSequenceRef = useRef(0);
  const lastPoemIdRef = useRef<string | null>(null);

  const copy = UI_COPY[language];
  const localizedPlaces = useMemo<LocalizedPlace[]>(
    () => places.map((place) => ({ ...place, ...PLACE_COPY[language][place.id] })),
    [language],
  );
  const selectedPlace = useMemo(
    () => localizedPlaces.find((place) => place.id === selectedId) ?? null,
    [localizedPlaces, selectedId],
  );
  const activeId = hoveredId ?? pendingId ?? selectedId;

  useEffect(() => {
    document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // The language still changes for this visit when storage is unavailable.
    }
  }, [language]);

  const setEnterButtonRef = useCallback((node: HTMLButtonElement | null) => {
    if (!node || !restoreEnterFocusRef.current) return;
    restoreEnterFocusRef.current = false;
    node.focus({ preventScroll: true });
  }, []);

  const clearArrivalTimer = () => {
    if (arrivalTimerRef.current !== null) window.clearTimeout(arrivalTimerRef.current);
    arrivalTimerRef.current = null;
  };

  const clearArrivalEffectTimer = () => {
    if (arrivalEffectTimerRef.current !== null) window.clearTimeout(arrivalEffectTimerRef.current);
    arrivalEffectTimerRef.current = null;
  };

  const focusLater = (callback: () => void, delay: number) => {
    if (focusTimerRef.current !== null) window.clearTimeout(focusTimerRef.current);
    focusTimerRef.current = window.setTimeout(() => {
      callback();
      focusTimerRef.current = null;
    }, delay);
  };

  const finishTravel = (placeId: Place["id"] | null) => {
    setMoving(false);
    setRoute(null);
    setPendingId(null);
    if (!placeId) return;
    setSelectedId(placeId);
    setVisited((current) => new Set(current).add(placeId));
    clearArrivalEffectTimer();
    arrivalSequenceRef.current += 1;
    setArrivalEvent({ id: placeId, sequence: arrivalSequenceRef.current });
    arrivalEffectTimerRef.current = window.setTimeout(() => {
      setArrivalEvent(null);
      arrivalEffectTimerRef.current = null;
    }, reducedMotion ? 650 : 1900);
    focusLater(() => closeRef.current?.focus(), reducedMotion ? 0 : 100);
  };

  const revealRandomPoem = () => {
    const candidates = WEST_LAKE_POEMS.filter((poem) => poem.id !== lastPoemIdRef.current);
    const poem = candidates[Math.floor(Math.random() * candidates.length)] ?? WEST_LAKE_POEMS[0];
    poemSequenceRef.current += 1;
    lastPoemIdRef.current = poem.id;
    setPoemReading({ poem, sequence: poemSequenceRef.current });
  };

  const travelTo = (point: Point, placeId: Place["id"] | null = null) => {
    if (moving) return;
    if (placeId) setPoemReading(null);
    if (Math.hypot(point.x - boatPosition.x, point.y - boatPosition.y) < 0.35) {
      if (placeId) finishTravel(placeId);
      return;
    }
    clearArrivalTimer();
    clearArrivalEffectTimer();
    setArrivalEvent(null);
    if (focusTimerRef.current !== null) {
      window.clearTimeout(focusTimerRef.current);
      focusTimerRef.current = null;
    }
    const nextRoute = reducedMotion || !maskRef.current ? null : buildWaterRoute(boatPosition, point, pointIsWater);
    const seconds = nextRoute ? routeDuration(nextRoute) : 0;
    const directionPoints = nextRoute && nextRoute.length > 1 ? nextRoute : [boatPosition, point];
    for (let index = directionPoints.length - 2; index >= 0; index -= 1) {
      const dx = directionPoints[index + 1].x - directionPoints[index].x;
      if (Math.abs(dx) <= 0.08) continue;
      setBoatFacing(dx > 0 ? 1 : -1);
      break;
    }
    setEntered(true);
    setHasExplored(true);
    setSelectedId(null);
    setPendingId(placeId);
    setRoute(nextRoute);
    setTravelSeconds(seconds);
    setBoatPosition(nextRoute && nextRoute.length < 2 ? boatPosition : point);
    setMoving(!reducedMotion && Boolean(nextRoute && nextRoute.length > 1));
    lastPlaceRef.current = placeId;

    if (reducedMotion || !nextRoute || nextRoute.length < 2) {
      finishTravel(placeId);
      return;
    }
    arrivalTimerRef.current = window.setTimeout(() => finishTravel(placeId), seconds * 1000 + 30);
  };

  const closeDetail = () => {
    const placeId = selectedId ?? pendingId ?? lastPlaceRef.current;
    clearArrivalTimer();
    setPendingId(null);
    setSelectedId(null);
    setMoving(false);
    setRoute(null);
    const index = places.findIndex((place) => place.id === placeId);
    if (index >= 0) focusLater(() => markerRefs.current[index]?.focus(), reducedMotion ? 0 : 80);
  };

  const pointIsWater = (point: Point) => {
    const mask = maskRef.current;
    if (!mask) return false;
    return maskPointIsWater(mask, point);
  };

  const pointHasWaterMargin = (point: Point) => {
    const mask = maskRef.current;
    if (!mask) return false;
    return maskPointHasWaterMargin(mask, point, FISH_WATER_MARGIN);
  };

  const createFish = (): Fish | null => {
    const safePoints = safeWaterPointsRef.current;
    if (safePoints.length === 0) return null;

    for (let attempt = 0; attempt < 32; attempt += 1) {
      const start = safePoints[Math.floor(Math.random() * safePoints.length)];
      const angle = Math.random() * Math.PI * 2;
      const distance = 4.8 + Math.random() * 5.2;
      const end = {
        x: start.x + Math.cos(angle) * distance,
        y: start.y + Math.sin(angle) * distance,
      };
      const bend = (Math.random() - 0.5) * 1.4;
      const middle = {
        x: (start.x + end.x) / 2 - Math.sin(angle) * bend,
        y: (start.y + end.y) / 2 + Math.cos(angle) * bend,
      };
      if (!pointHasWaterMargin(end) || !pointHasWaterMargin(middle)) continue;
      if (!segmentStaysOnWater(start, middle, pointHasWaterMargin)) continue;
      if (!segmentStaysOnWater(middle, end, pointHasWaterMargin)) continue;

      fishIdRef.current += 1;
      return {
        id: fishIdRef.current,
        path: [start, middle, end],
        duration: 3.5 + Math.random() * 1.8,
        angle: Math.atan2(end.y - start.y, end.x - start.x) * (180 / Math.PI),
        scale: 0.72 + Math.random() * 0.35,
        tone: Math.floor(Math.random() * 3) as Fish["tone"],
      };
    }
    return null;
  };

  const handleLakeLoad = (event: React.SyntheticEvent<HTMLImageElement>) => {
    const canvas = document.createElement("canvas");
    canvas.width = MASK_SIZE;
    canvas.height = MASK_SIZE;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return;
    context.drawImage(event.currentTarget, 0, 0, MASK_SIZE, MASK_SIZE);
    const mask = context.getImageData(0, 0, MASK_SIZE, MASK_SIZE);
    maskRef.current = mask;
    const safePoints: Point[] = [];
    for (let y = 10; y < MASK_SIZE - 10; y += 4) {
      for (let x = 10; x < MASK_SIZE - 10; x += 4) {
        const point = { x: (x / (MASK_SIZE - 1)) * 100, y: (y / (MASK_SIZE - 1)) * 100 };
        if (!maskPointHasWaterMargin(mask, point, FISH_WATER_MARGIN)) continue;
        safePoints.push(point);
      }
    }
    safeWaterPointsRef.current = safePoints;
    setMaskReady(safePoints.length > 0);
  };

  const handleMapClick = (event: React.MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const point = {
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
    };
    if (moving || !pointIsWater(point)) return;
    revealRandomPoem();
    travelTo(point);
  };

  const enterLake = () => {
    setEntered(true);
    focusLater(() => markerRefs.current[0]?.focus(), reducedMotion ? 0 : 480);
  };

  const returnHome = () => {
    if (moving) return;
    clearArrivalTimer();
    clearArrivalEffectTimer();
    if (focusTimerRef.current !== null) {
      window.clearTimeout(focusTimerRef.current);
      focusTimerRef.current = null;
    }
    setHoveredId(null);
    setPendingId(null);
    setSelectedId(null);
    setArrivalEvent(null);
    setRoute(null);
    setFish([]);
    setPoemReading(null);
    setHasExplored(false);
    lastPlaceRef.current = null;
    lastPoemIdRef.current = null;
    restoreEnterFocusRef.current = true;
    setEntered(false);
  };

  useEffect(() => {
    if (!selectedId && !pendingId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !moving) closeDetail();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedId, pendingId, moving]);

  useEffect(() => {
    fishGenerationRef.current += 1;
    const generation = fishGenerationRef.current;
    let spawnTimer: number | null = null;

    const clearSpawnTimer = () => {
      if (spawnTimer !== null) window.clearTimeout(spawnTimer);
      spawnTimer = null;
    };

    if (!entered || !maskReady || reducedMotion) {
      setFish([]);
      return () => {
        fishGenerationRef.current += 1;
        clearSpawnTimer();
      };
    }

    const scheduleFish = (minimum: number, range: number) => {
      clearSpawnTimer();
      spawnTimer = window.setTimeout(() => {
        if (generation !== fishGenerationRef.current || document.hidden) return;
        const nextFish = createFish();
        if (nextFish) setFish((current) => [...current, nextFish].slice(-3));
        scheduleFish(2600, 3200);
      }, minimum + Math.random() * range);
    };

    const handleVisibility = () => {
      clearSpawnTimer();
      setFish([]);
      if (!document.hidden && generation === fishGenerationRef.current) scheduleFish(700, 700);
    };

    document.addEventListener("visibilitychange", handleVisibility);
    scheduleFish(550, 550);
    return () => {
      fishGenerationRef.current += 1;
      clearSpawnTimer();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [entered, maskReady, reducedMotion]);

  useEffect(() => () => {
    clearArrivalTimer();
    clearArrivalEffectTimer();
    if (focusTimerRef.current !== null) window.clearTimeout(focusTimerRef.current);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <main className={`portfolio-shell ${entered ? "is-entered" : ""}`}>
        <header className="topbar">
          <p className="topbar__name">Kaixiang Zhang</p>
          <div
            className="language-switch"
            role="group"
            aria-label={copy.languagePicker}
            data-language={language}
          >
            <span className="language-switch__indicator" aria-hidden="true" />
            <button
              type="button"
              lang="zh-CN"
              aria-label={copy.chineseOption}
              aria-pressed={language === "zh"}
              onClick={() => setLanguage("zh")}
            >
              中
            </button>
            <button
              type="button"
              lang="en"
              aria-label={copy.englishOption}
              aria-pressed={language === "en"}
              onClick={() => setLanguage("en")}
            >
              EN
            </button>
          </div>
          <p className="topbar__location">
            <span>HANGZHOU · WEST LAKE</span>
            <span className="topbar__coordinates"> · 30°14′15″N · 120°08′27″E</span>
          </p>
        </header>

        <div className="world-layout">
          <section className="map-column" aria-label={copy.mapLabel}>
            <figure className="map-frame" onClick={handleMapClick}>
              <img className="lake-image" src={lakeImage} alt="" onLoad={handleLakeLoad} />

              <div className="landmark-layer" aria-hidden="true">
                {places.map((place) => (
                  <span
                    key={place.id}
                    className={`landmark-art landmark-art--${place.id} ${activeId === place.id ? "is-active" : ""} ${visited.has(place.id) ? "is-visited" : ""}`}
                    style={{
                      left: `${place.marker.x}%`,
                      top: `${place.marker.y}%`,
                      backgroundImage: place.image ? `url(${place.image})` : undefined,
                      maskImage: `url(${place.mask})`,
                      WebkitMaskImage: `url(${place.mask})`,
                    }}
                  />
                ))}
              </div>

              <motion.div className="map-fog" animate={{ opacity: entered ? 0 : 1 }} transition={{ duration: 0.8 }} />

              {entered ? (
                <>
                  <AnimatePresence>{route ? <RouteLine points={route} duration={travelSeconds} /> : null}</AnimatePresence>
                  <div className="fish-layer" aria-hidden="true">
                    {fish.map((item) => (
                      <LakeFish
                        key={item.id}
                        fish={item}
                        onComplete={() => setFish((current) => current.filter((candidate) => candidate.id !== item.id))}
                      />
                    ))}
                  </div>
                  <Boat position={boatPosition} route={route} duration={travelSeconds} moving={moving} facing={boatFacing} />
                  {arrivalEvent ? (
                    <ArrivalEffect
                      key={`${arrivalEvent.id}-${arrivalEvent.sequence}`}
                      event={arrivalEvent}
                      reducedMotion={reducedMotion}
                    />
                  ) : null}
                  <nav className="hotspot-layer" aria-label={copy.landmarksLabel}>
                    {localizedPlaces.map((place, index) => (
                      <PlaceHotspot
                        key={place.id}
                        place={place}
                        index={index}
                        active={activeId === place.id}
                        visited={visited.has(place.id)}
                        buttonRef={(node) => { markerRefs.current[index] = node; }}
                        onOpen={() => travelTo(place.arrival, place.id)}
                        onHover={setHoveredId}
                        onNavigate={(nextIndex) => markerRefs.current[nextIndex]?.focus()}
                        disabled={moving}
                        separator={copy.hotspotSeparator}
                        visitedSuffix={copy.visitedSuffix}
                      />
                    ))}
                  </nav>
                  <motion.button
                    type="button"
                    className="map-home"
                    aria-label={copy.homeLabel}
                    disabled={moving}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: reducedMotion ? 0 : 0.18, duration: reducedMotion ? 0 : 0.32 }}
                    onClick={(event) => {
                      event.stopPropagation();
                      returnHome();
                    }}
                  >
                    <span className="map-home__mark" aria-hidden="true"><House /></span>
                    <span className="map-home__label">
                      <span>{copy.homePrimary}</span>
                      <small>{copy.homeSecondary}</small>
                    </span>
                  </motion.button>
                </>
              ) : null}
              <figcaption className="sr-only">{copy.figcaption}</figcaption>
            </figure>
          </section>

          <section className="side-stage" aria-label={copy.sideStageLabel}>
            <AnimatePresence mode="wait">
              {!entered ? <Welcome onEnter={enterLake} buttonRef={setEnterButtonRef} /> : null}
              {entered && selectedPlace ? (
                <PlaceDetail
                  place={selectedPlace}
                  language={language}
                  closeRef={closeRef}
                  onClose={closeDetail}
                />
              ) : null}
              {entered && !selectedPlace && !pendingId && poemReading ? (
                <LakePoemReading
                  key={`${poemReading.poem.id}-${poemReading.sequence}`}
                  poem={poemReading.poem}
                  language={language}
                  reducedMotion={reducedMotion}
                />
              ) : null}
              {entered && !selectedPlace && !pendingId && !poemReading && !hasExplored ? (
                <motion.p key="hint" className="map-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  {copy.hint}
                </motion.p>
              ) : null}
            </AnimatePresence>
          </section>
        </div>

        <p className="sr-only" aria-live="polite">
          {moving
            ? copy.movingStatus
            : selectedPlace
              ? copy.arrivedStatus(selectedPlace.landmark)
              : entered
                ? copy.mapOpenStatus
                : ""}
        </p>

        <footer className="site-footer">
          <p>@2026 Kaixiang Zhang</p>
        </footer>
      </main>
    </MotionConfig>
  );
}
