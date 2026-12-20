import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { WEST_LAKE_POEMS } from "../data/westLakePoems";
import { WEST_LAKE_POEM_MEANINGS_EN } from "../data/westLakePoemMeanings";
import type { Language } from "../localization";
import { Nameplate, WavingHand, Sparkle, Heart, Pin, PixelArrow } from "./PixelArt";
import Socials from "./Socials";
import Window from "./Window";

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Shanghai", hourCycle: "h23", hour: "2-digit", minute: "2-digit",
});

function LakeClock({ lang }: { lang: Language }) {
  const [time, setTime] = useState(() => clock.format(new Date()));
  useEffect(() => {
    const timer = window.setInterval(() => setTime(clock.format(new Date())), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <div className="location">
      <Pin />
      <span>{lang === "zh" ? "杭州 · 西湖" : "West Lake, Hangzhou"}</span>
      <time dateTime={time}>{time}</time>
    </div>
  );
}

function Poetry({ lang, onClose }: { lang: Language; onClose: () => void }) {
  const zh = lang === "zh";
  const [index, setIndex] = useState(0);
  const poem = WEST_LAKE_POEMS[index];
  const length = WEST_LAKE_POEMS.length;
  return (
    <Window title={zh ? "湖上诗笺" : "Poems of West Lake"} lang={lang} onClose={onClose} className="poetry">
      <div aria-live="polite" className="poem" lang="zh-CN" key={poem.id}>
        <h3>{poem.title}</h3>
        <small>{poem.dynasty} · {poem.author}</small>
        {poem.lines.map((line, i) => (
          <p key={i}>{line}{!zh && <span lang="en">{WEST_LAKE_POEM_MEANINGS_EN[poem.id][i]}</span>}</p>
        ))}
        <a href={poem.source} lang={lang} target="_blank" rel="noopener noreferrer">
          {zh ? "查看出处" : "Original text"} <ArrowUpRight size={15}/>
        </a>
      </div>
      <div className="pager">
        <button aria-label={zh ? "上一首" : "Previous poem"} onClick={() => setIndex((index + length - 1) % length)}><ChevronLeft /></button>
        <span>{index + 1} / {length}</span>
        <button aria-label={zh ? "下一首" : "Next poem"} onClick={() => setIndex((index + 1) % length)}><ChevronRight /></button>
      </div>
    </Window>
  );
}

function Cat({ lang }: { lang: Language }) {
  const [pats, setPats] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => {
    if (!pats) return;
    const timer = window.setTimeout(() => setSpeaking(false), 3400);
    return () => window.clearTimeout(timer);
  }, [pats]);
  const phrases = lang === "zh"
    ? ["喵～", "点小船，读首诗！", "水里藏着鱼呢。", "点一下塔，天就变了。", "呼噜呼噜…"]
    : ["Meow!", "Try the boat for a poem!", "Tap the water for koi!", "Tap the pagoda to change the sky.", "Purrr…"];
  return (
    <button className="spot cat" aria-label={lang === "zh" ? "摸摸橘猫" : "Pet the cat"}
      onClick={() => { setSpeaking(true); setPats(pats + 1); }}>
      <span className="cat-heart"><Heart/></span>
      <span role="status" key={pats}>{speaking && <span className="speech">{phrases[(pats - 1) % phrases.length]}</span>}</span>
    </button>
  );
}

function Koi({ lang }: { lang: Language }) {
  const [jump, setJump] = useState<{ x: number; y: number; id: number }>();
  useEffect(() => {
    if (!jump) return;
    const timeout = window.setTimeout(() => setJump(undefined), 1200);
    return () => window.clearTimeout(timeout);
  }, [jump]);
  return (
    <>
      <button className="water" aria-label={lang === "zh" ? "轻点湖面，看锦鲤跃起" : "Tap the water to see a koi jump"}
        onClick={event => {
          const rect = event.currentTarget.parentElement!.getBoundingClientRect();
          setJump({
            x: event.detail ? (event.clientX - rect.left) / rect.width * 100 : 40,
            y: event.detail ? (event.clientY - rect.top) / rect.height * 100 : 78,
            id: event.timeStamp,
          });
        }}/>
      {jump && <span key={jump.id} aria-hidden="true" className="koi" style={{ left: jump.x + "%", top: jump.y + "%" }}>
        <svg viewBox="0 0 22 12" shapeRendering="crispEdges">
          <path fill="#172d50" d="M0 2h3v1h2v1h2V3h3V2h1V0h4v2h3v1h2v1h1v1h1v3h-2v1h-3v1h-3v2h-3v-2H9V9H7V8H5v1H3v1H0V7h1V5H0Z"/>
          <path fill="#ff6928" d="M1 3h2v1h2v1h3V4h3V3h1V1h2v2h4v1h2v2h1v1h-2v1h-3v1h-3v2h-1V9h-2V8H8V7H5v1H3v1H1V7h1V5H1Z"/>
          <path fill="#fff4d3" d="M6 5h2V4h2v3h3V5h2V3h1v3h1v2h-2v1h-4V8H8V7H6Z"/>
          <path fill="#172d50" d="M18 5h1v2h-1Z"/>
        </svg>
      </span>}
    </>
  );
}

const gleams = [
  [8, 70], [11, 76], [28, 75], [38, 81], [48, 69], [55, 74],
  [33, 89], [43, 73], [53, 93], [7, 68], [31, 71], [88, 73],
];

type Props = { lang: Language; night: boolean; toggleTime: () => void; timeLabel: string };

export default function Lake({ lang, night, toggleTime, timeLabel }: Props) {
  const zh = lang === "zh";
  const [poetry, setPoetry] = useState(false);
  const name = night ? "night" : "day";
  return (
    <section className="hero" id="home" aria-label={zh ? "杭州西湖" : "West Lake, Hangzhou"}>
      <div className="scene">
        <picture>
          <source media="(max-aspect-ratio: 4/5)" srcSet={`/lake/${name}-portrait.webp`} />
          <img src={`/lake/${name}.webp`} fetchPriority="high" draggable={false}
            alt={zh ? "西湖边的栈桥上，一人一猫望向游船和雷峰塔。" : "A man and a cat sit on a pier facing a boat and Leifeng Pagoda on West Lake."}/>
        </picture>
        {gleams.map(([x, y], i) => (
          <span key={i} className="gleam" style={{left: x + "%", top: y + "%", animationDelay: -i * .73 + "s"}} />
        ))}
        <Koi lang={lang}/>
        <button className="spot pagoda" onClick={toggleTime} aria-label={timeLabel}><span className="hint">{timeLabel}</span></button>
        <button className="spot boat" onClick={() => setPoetry(true)}>
          <span className="hint">{zh ? "读一首西湖诗" : "Read a poem"}</span>
        </button>
        <a className="spot boy" href="#about"><span className="hint">{zh ? "关于我" : "About me"}</span></a>
        <Cat lang={lang} />
      </div>

      <div className="welcome">
        <div className="greeting"><WavingHand />{zh ? "你好" : "Hi"}</div>
        <div className="title-line">
          <Nameplate />
          <span className="stars"><Sparkle /><Sparkle /></span>
        </div>
        <div className="hero-actions">
          <a className="pixel-button primary" href="#about">{zh ? "关于我" : "About me"} <PixelArrow /></a>
          <Socials />
        </div>
      </div>

      <LakeClock lang={lang} />
      <a className="scroll-hint" href="#about" aria-label={zh ? "向下浏览" : "Scroll down"}>
        <svg viewBox="0 0 18 16" aria-hidden="true" fill="currentColor" shapeRendering="crispEdges">
          {[0, 7].map(y => <path key={y} transform={`translate(0 ${y})`} d="M1 0h4v2h2v2h4V2h2V0h4v3h-2v2h-2v2h-2v2H7V7H5V5H3V3H1Z"/>)}
        </svg>
      </a>
      {poetry && <Poetry lang={lang} onClose={() => setPoetry(false)} />}
    </section>
  );
}
