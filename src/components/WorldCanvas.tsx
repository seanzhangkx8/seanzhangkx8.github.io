import { useEffect, useRef } from "react";
import land from "../data/land.json";

// Pairs of start and end columns on each half-degree latitude row.
// Scan-converted from Natural Earth via world-atlas 2.0.2, land-110m.
const atlas = new Uint8Array(720 * 360);
land.forEach((row, y) => {
  for (let i = 0; i < row.length; i += 2) atlas.fill(1, 720 * y + row[i], 720 * y + row[i + 1]);
});

export type Place = {
  code: string;
  latitude: number;
  longitude: number;
  name: string;
  visits: number;
};

type Props = {
  places: Place[];
  focus?: Place;
  spinning: boolean;
  large?: boolean;
  onTurn?: () => void;
  label?: string;
};

const rad = Math.PI / 180;
const tint = {
  land: ["#156254", "#229259", "#56bd58", "#8ada55", "#b9ea66"],
  sea: ["#1545a0", "#1a6fd1", "#258bf2", "#3eadff", "#75d9ff"],
  ice: ["#8dcffc", "#b0dbff", "#d4f7ff", "#edffff", "#ffffff"],
};

function draw(ctx: CanvasRenderingContext2D, center: number, tilt: number, places: Place[], selected?: Place) {
  const size = ctx.canvas.width;
  const half = size / 2;
  const radius = half - (size > 60 ? 4 : 2);
  const sin = Math.sin(tilt * rad);
  const cos = Math.cos(tilt * rad);
  ctx.clearRect(0, 0, size, size);
  for (let py = 0; py < size; py++) {
    const y = (half - py - .5) / radius;
    for (let px = 0; px < size; px++) {
      const x = (px - half + .5) / radius;
      const z2 = 1 - x * x - y * y;
      if (z2 < 0) {
        if (z2 < -.115) continue;
        ctx.fillStyle = "#102448";
      } else {
        // Inverse orthographic projection, looking slightly down from the north.
        const z = Math.sqrt(z2);
        const lat = Math.asin(y * cos + z * sin) / rad;
        const lon = Math.atan2(x, z * cos - y * sin) / rad + center;
        const column = Math.floor(((lon + 540) % 360) * 2);
        const row = Math.min(359, Math.floor((90 - lat) * 2));
        const isLand = atlas[row * 720 + column];
        const palette = lat > 73 || lat < -67 ? tint.ice : isLand ? tint.land : tint.sea;
        const light = z * .65 - x * .46 + y * .58;
        const level = light < -.2 ? 0 : light < .14 ? 1 : light < .62 ? 2 : light < .87 ? 3 : 4;
        ctx.fillStyle = z < .19 && light > 0 ? "#b0f2ff" : palette[level];
      }
      ctx.fillRect(px, py, 1, 1);
    }
  }

  for (const point of places) {
    const lat = point.latitude * rad;
    const angle = (point.longitude - center) * rad;
    const d = Math.cos(lat) * Math.cos(angle);
    if (Math.sin(lat) * sin + d * cos <= 0) continue;
    const x = Math.round(half + radius * Math.cos(lat) * Math.sin(angle));
    const y = Math.round(half - radius * (Math.sin(lat) * cos - d * sin));
    const r = size <= 60 ? 2 : selected === point ? 4 : 3;
    for (let i = r + 1; i >= r - 1; i--) {
      ctx.beginPath();
      ctx.fillStyle = i > r ? "#102448" : i === r ? "#fff" : "#ff472e";
      ctx.arc(x, y, i, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export default function WorldCanvas({ places, focus, spinning, large, onTurn, label }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const center = useRef(focus?.longitude ?? places[0]?.longitude ?? 102);
  const drag = useRef<number | null>(null);
  const size = large ? 124 : 44;
  const tilt = useRef(19);

  useEffect(() => {
    if (focus) {
      center.current = focus.longitude;
      tilt.current = Math.max(-55, Math.min(62, focus.latitude));
    } else if (!large && places[0]) {
      center.current = places[0].longitude;
    }
  }, [focus, large, places]);

  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    function paint() {
      if (ctx && !document.hidden) draw(ctx, center.current, tilt.current, places, focus);
    }
    paint();
    if (!spinning) return;
    const id = window.setInterval(() => {
      if (document.hidden || drag.current !== null) return;
      center.current = (center.current + .65) % 360;
      paint();
    }, 90);
    return () => window.clearInterval(id);
  }, [focus, places, spinning]);

  function turn(distance: number) {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    onTurn?.();
    center.current = (center.current + distance + 360) % 360;
    draw(ctx, center.current, tilt.current, places, focus);
  }

  return (
    <canvas ref={ref} width={size} height={size} aria-hidden={!large} aria-label={label}
      tabIndex={large ? 0 : undefined}
      onPointerDown={large ? event => {
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = event.clientX;
      } : undefined}
      onPointerMove={event => {
        if (drag.current === null) return;
        turn((drag.current - event.clientX) * 140 / event.currentTarget.clientWidth);
        drag.current = event.clientX;
      }}
      onLostPointerCapture={() => { drag.current = null; }}
      onKeyDown={event => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          turn(event.key === "ArrowRight" ? 15 : -15);
        }
      }}
    />
  );
}
