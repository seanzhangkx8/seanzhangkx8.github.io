import { useEffect, useRef, useState } from "react";
import { SoundIcon } from "./PixelArt";
import type { Language } from "../localization";

// A quiet, repeating pentatonic phrase, synthesized only after a user gesture.
const melody = [
  74, 76, 79, 0, 81, 0, 79, 76, 74, 0, 71, 0, 69, 0, 0, 0,
  67, 69, 71, 0, 74, 0, 76, 79, 76, 0, 74, 0, 71, 0, 0, 0,
  79, 0, 81, 83, 86, 0, 83, 81, 79, 0, 76, 0, 74, 0, 0, 0,
  71, 74, 76, 0, 74, 0, 71, 69, 67, 0, 69, 71, 67, 0, 0, 0,
];
const bass = [55, 50, 52, 47, 48, 55, 50, 57, 52, 59, 55, 50, 48, 50, 43, 50];

function pluck(audio: AudioContext, time: number, pitch: number, low: boolean) {
  const osc = audio.createOscillator();
  const env = audio.createGain();
  osc.type = low ? "sine" : "triangle";
  osc.frequency.value = 440 * 2 ** ((pitch - 69) / 12);
  env.gain.setValueAtTime(0, time);
  env.gain.linearRampToValueAtTime(low ? .045 : .036, time + .035);
  env.gain.exponentialRampToValueAtTime(.0001, time + (low ? 2.3 : 1.6));
  osc.connect(env).connect(audio.destination);
  osc.start(time);
  osc.stop(time + 2.4);
}

function play(audio: AudioContext) {
  let step = 0;
  let next = audio.currentTime + .03;
  function advance() {
    next = Math.max(audio.currentTime, next);
    while (next < audio.currentTime + .3) {
      if (melody[step]) pluck(audio, next, melody[step], false);
      if (step % 4 === 0) pluck(audio, next, bass[step / 4], true);
      next += .35;
      step = (step + 1) % melody.length;
    }
  }
  advance();
  const id = window.setInterval(advance, 150);
  return () => {
    window.clearInterval(id);
    void audio.close();
  };
}

export default function Music({ lang }: { lang: Language }) {
  const [on, setOn] = useState(false);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);
  const label = lang === "zh" ? (on ? "关闭音乐" : "播放音乐") : (on ? "Mute music" : "Play music");
  function toggle() {
    if (on) {
      stop.current?.();
      stop.current = null;
    } else {
      const audio = new AudioContext();
      void audio.resume();
      stop.current = play(audio);
    }
    setOn(!on);
  }
  if (!window.AudioContext) return null;
  return (
    <button className="pixel-button tool" aria-pressed={on} aria-label={label} title={label} onClick={toggle}>
      <SoundIcon on={on} />
    </button>
  );
}
