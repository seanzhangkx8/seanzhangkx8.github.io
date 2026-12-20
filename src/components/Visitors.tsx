import { useEffect, useMemo, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useReducedMotion } from "motion/react";
import type { Language } from "../localization";
import regions from "../data/regions.json";
import Window from "./Window";
import WorldCanvas, { type Place } from "./WorldCanvas";

type Region = keyof typeof regions;
type Visit = { code: Region; visits: number };

const endpoint = import.meta.env.VITE_VISITS_URL?.trim();
const isRegion = (v: unknown): v is Region => typeof v === "string" && Object.hasOwn(regions, v);
function localRegion() {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return (Object.keys(regions) as Region[]).find(code => (regions[code][2] as string[]).includes(zone));
}

// Share one page-view request across mounts, including the dev StrictMode remount.
let request: Promise<Visit[]> | undefined;
async function recordVisit(): Promise<Visit[]> {
  const response = await fetch(endpoint, {
    method: "POST", credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) throw new Error("Visitor service unavailable");
  const data = await response.json();
  if (!Array.isArray(data)) throw new Error("Unknown visitor response");
  return data.filter(row => isRegion(row?.code) && Number.isSafeInteger(row.visits) && row.visits > 0);
}

export default function Visitors({ lang }: { lang: Language }) {
  const zh = lang === "zh";
  const reduced = useReducedMotion();
  const [dialog, setDialog] = useState(false);
  const [selected, setSelected] = useState<string>();
  const [spinning, setSpinning] = useState(!reduced);
  const [visits, setVisits] = useState<Visit[] | null>(null);
  const [offline, setOffline] = useState(!endpoint);
  const [region, setRegion] = useState(localRegion);
  const names = useMemo(() => new Intl.DisplayNames([lang], { type: "region" }), [lang]);
  const places = useMemo(() => {
    const rows = visits ?? (offline && region ? [{code: region, visits: 1}] : []);
    return rows.map(({code, visits}): Place => ({
      code, visits, name: names.of(code) ?? code,
      latitude: Number(regions[code][0]), longitude: Number(regions[code][1]),
    }));
  }, [visits, offline, region, names]);
  const focus = places.find(place => place.code === selected);

  useEffect(() => {
    if (!endpoint) return;
    request ??= recordVisit();
    request.then(setVisits).catch(() => setOffline(true));
  }, []);

  function select(code?: string) {
    setSelected(code);
    setSpinning(false);
  }

  const title = zh ? "访客足迹" : "Visitors";
  const spinLabel = spinning ? (zh ? "暂停旋转" : "Pause") : (zh ? "自动旋转" : "Rotate");

  return (
    <>
      <button className="visitor-button" aria-label={title} aria-haspopup="dialog" onClick={() => {
        setSelected(places[0]?.code);
        setSpinning(!places.length && !reduced);
        setDialog(true);
      }}>
        <WorldCanvas places={places} spinning={!reduced && !dialog} />
        <span>{title}</span>
      </button>
      {dialog && <Window lang={lang} title={title} className="visitors" onClose={() => setDialog(false)}>
        <div className="planet">
          <WorldCanvas places={places} focus={focus} spinning={spinning} large
            label={zh ? "拖动或用左右键旋转地球" : "Drag or use arrow keys to turn the globe"}
            onTurn={() => select()}/>
          <button onClick={() => { setSelected(undefined); setSpinning(!spinning); }} aria-label={spinLabel} title={spinLabel}>
            {spinning ? <Pause size={17}/> : <Play size={17}/>}
          </button>
        </div>
        <p className="drag-hint">{zh ? "拖动地球，或选择下方地区" : "Drag the globe or select a region"}</p>
        {offline ? (
          <div className="local-visit">
            <label>
              {zh ? "本次访问" : "Your visit"}
              <select value={region ?? ""} onChange={e => {
                const code = e.target.value;
                if (!isRegion(code)) return;
                setRegion(code);
                select(code);
              }}>
                <option value="" disabled>{zh ? "选择地区" : "Choose region"}</option>
                {Object.keys(regions).map(code => <option key={code} value={code}>{names.of(code)}</option>)}
              </select>
            </label>
            <p>{endpoint && (zh ? "共享统计暂时不可用。" : "Shared statistics are unavailable. ")}
              {zh ? "仅在本机显示。默认按浏览器时区估算，可手动调整。" : "Local view only. The initial region is estimated from your browser’s time zone."}</p>
          </div>
        ) : visits === null ? <p>{zh ? "正在读取足迹…" : "Loading visits…"}</p> : (
          <div className="shared-visits">
            <strong>{zh ? `来自 ${places.length} 个国家和地区` : `Visits from ${places.length} ${places.length === 1 ? "region" : "regions"}`}</strong>
            <div className="region-list">
              {places.map(place => <button key={place.code} aria-pressed={selected === place.code} onClick={() => select(place.code)}>
                {place.name} <span>{place.visits.toLocaleString(lang)} {zh ? "次" : place.visits === 1 ? "visit" : "visits"}</span>
              </button>)}
            </div>
            <p>{zh ? "按网络所在地区汇总页面访问次数，圆点代表地区，不显示个人位置。" : "Page views grouped by network region. Dots represent regions, never individual locations."}</p>
          </div>
        )}
      </Window>}
    </>
  );
}
