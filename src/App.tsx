import { useEffect, useLayoutEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { sections, usePreference, type Language } from "./localization";
import { ThemeIcon } from "./components/PixelArt";
import Lake from "./components/Lake";
import Music from "./components/Music";
import Portfolio from "./components/Portfolio";
import Visitors from "./components/Visitors";

export default function App() {
  const [lang, toggleLanguage] = usePreference<Language>("kaixiang-language", "zh", "en");
  const [light, toggleTime] = usePreference("west-lake-light", "day", "night");
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState<string>("home");
  const [scrolled, setScrolled] = useState(false);
  const night = light === "night";
  const zh = lang === "zh";
  const timeLabel = zh ? (night ? "切换到白天" : "切换到夜晚") : (night ? "Day view" : "Night view");

  useLayoutEffect(() => {
    // The browser may have tried to find the anchor before React mounted.
    const id = window.location.hash.slice(1);
    if (sections.some(section => section.id === id)) {
      document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    document.documentElement.dataset.light = light;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", light === "night" ? "#061346" : "#75c7fb");
  }, [lang, light]);

  useEffect(() => {
    function track() {
      const end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const threshold = Math.min(window.innerHeight * .34, 200);
      const section = sections.findLast(item => (document.getElementById(item.id)?.getBoundingClientRect().top ?? Infinity) <= threshold);
      setActive(end ? "photos" : section?.id ?? "home");
      setScrolled(window.scrollY > 36);
    }
    track();
    window.addEventListener("scroll", track, { passive: true });
    window.addEventListener("resize", track);
    return () => {
      window.removeEventListener("scroll", track);
      window.removeEventListener("resize", track);
    };
  }, []);

  return (
    <>
      <header className={`topbar${scrolled || menu ? " solid" : ""}`} onKeyDown={event => {
        if (menu && event.key === "Escape") {
          setMenu(false);
          event.currentTarget.querySelector<HTMLButtonElement>(".menu")?.focus();
        }
      }} onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setMenu(false);
      }}>
        <a className="avatar" href="#home" aria-label={zh ? "返回首页" : "Back home"} onClick={() => setMenu(false)}>
          <img src="/lake/sean.svg" alt="" width="50" height="50" />
        </a>
        <nav id="navigation" aria-label={zh ? "主导航" : "Main navigation"} className={menu ? "expanded" : ""}>
          {sections.map(item => (
            <a key={item.id} href={`#${item.id}`} aria-current={active === item.id ? "location" : undefined}
               onClick={() => setMenu(false)}>{item[lang]}</a>
          ))}
        </nav>
        <div className="tools">
          <Music lang={lang} />
          <button className="pixel-button tool" onClick={toggleTime} title={timeLabel} aria-label={timeLabel}>
            <ThemeIcon night={night}/>
          </button>
          <button className="pixel-button tool language" aria-label={zh ? "Switch to English" : "切换至中文"} onClick={toggleLanguage}>
            {zh ? "EN" : "中"}
          </button>
          <button className="pixel-button tool menu" aria-label={zh ? "导航菜单" : "Menu"} aria-controls="navigation"
            aria-expanded={menu} onClick={event => {
              if (!menu && event.detail === 0) {
                requestAnimationFrame(() => document.querySelector<HTMLElement>("#navigation a")?.focus());
              }
              setMenu(!menu);
            }}>{menu ? <X/> : <Menu/>}</button>
        </div>
      </header>
      <main>
        <Lake lang={lang} night={night} toggleTime={toggleTime} timeLabel={timeLabel}/>
        <Portfolio lang={lang} />
      </main>
      <Visitors lang={lang}/>
    </>
  );
}
