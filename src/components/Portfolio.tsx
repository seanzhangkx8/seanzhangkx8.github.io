import { useState, type ReactNode } from "react";
import { ArrowUp, ArrowUpRight, Gamepad2, GraduationCap, Maximize2, MessagesSquare } from "lucide-react";
import { sections, type Language } from "../localization";
import { Sparkle } from "./PixelArt";
import Window from "./Window";
import Socials from "./Socials";

const papers = [
  {
    venue: "EMNLP 2025",
    title: "A Similarity Measure for Comparing Conversational Dynamics",
    authors: ["Kaixiang Zhang", "Sang Min Jung", "Cristian Danescu-Niculescu-Mizil"],
    coFirst: true,
    links: [
      { zh: "论文", en: "Paper", url: "https://aclanthology.org/2025.findings-emnlp.1327/" },
      { zh: "PDF", en: "PDF", url: "https://aclanthology.org/2025.findings-emnlp.1327.pdf" },
      { zh: "海报", en: "Poster", url: "https://www.cs.cornell.edu/~cristian/pdfs/comparing_conversational_dynamics_poster.pdf" },
      { zh: "视频", en: "Video", url: "https://drive.google.com/file/d/1zbg4SplXEkJnfuyLJSu2c3OBpso859-Q/view" },
    ],
  },
  {
    venue: "CSCW 2025",
    title: "Time is On My Side: Dynamics of Talk-Time Sharing in Video-chat Conversations",
    authors: ["Kaixiang Zhang", "Justine Zhang", "Cristian Danescu-Niculescu-Mizil"],
    links: [
      { zh: "论文", en: "Paper", url: "https://doi.org/10.1145/3757511" },
    ],
  },
];

const projects = [
  {
    title: "ConvoKit", icon: MessagesSquare, url: "https://convokit.cornell.edu/",
    zh: "开源对话分析工具包",
    en: "Open Source Conversation Analysis Toolkit",
  },
  {
    title: "Grow Grow Giraffe", icon: Gamepad2,
    zh: "Gorges Games Studios 出品的趣味长颈鹿游戏",
    en: "Fun Giraffe Game by Gorges Games Studios",
  },
  {
    title: "康奈尔大学助教", enTitle: "Teaching at Cornell", icon: GraduationCap,
    zh: "人工智能、机器学习、计算机系统、面向对象设计与数据结构等等",
    en: "Artificial Intelligence, Machine Learning, Computer Systems, Object-Oriented Design and Data Structures, Language and Information, and Conversation Research",
  },
];

const photos = [
  { path: "/images/hangzhou.jpg", zh: "杭州 · 西湖上空的夏云", en: "Hangzhou · Summer clouds over West Lake" },
  { path: "/images/cornell.jpg", zh: "伊萨卡 · 傍晚的康奈尔", en: "Ithaca · Evening light at Cornell" },
];

function Section({ id, lang, children }: { id: string; lang: Language; children: ReactNode }) {
  const item = sections.find(s => s.id === id)!;
  return (
    <section id={id} className="section" aria-labelledby={id + "-title"}>
      <h2 id={id + "-title"}><Sparkle />{item[lang]}</h2>
      {children}
    </section>
  );
}

function Research({ lang }: { lang: Language }) {
  return (
    <Section id="research" lang={lang}>
      {papers.map(paper => (
        <article className="paper" key={paper.venue}>
          <div className="venue">{paper.venue}</div>
          <div>
            <h3 lang="en"><a href={paper.links[0].url} target="_blank" rel="noopener noreferrer">{paper.title}</a></h3>
            <div className="authors" lang="en">
              {paper.authors.map((name, i) => (
                <span key={name}>{i > 0 && ", "}{name === "Kaixiang Zhang" ? <strong>{name}</strong> : name}
                  {paper.coFirst && i < 2 && <sup>†</sup>}
                </span>
              ))}
            </div>
            <div className="paper-links">
              {paper.links.map(link => <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
                {link[lang]} <ArrowUpRight size={16} />
              </a>)}
            </div>
          </div>
        </article>
      ))}
    </Section>
  );
}

function Photos({ lang }: { lang: Language }) {
  const [photo, setPhoto] = useState<(typeof photos)[number] | null>(null);
  return (
    <Section id="photos" lang={lang}>
      <div className="photos">
        {photos.map(item => (
          <button key={item.path} className="snapshot" onClick={() => setPhoto(item)}>
            <img src={item.path} alt="" fetchPriority="low" width="1800" height="1350" />
            <span>{item[lang]}<Maximize2 size={16} /></span>
          </button>
        ))}
      </div>
      {photo && <Window lang={lang} title={photo[lang]} className="photo-window" onClose={() => setPhoto(null)}>
        <img src={photo.path} alt={photo[lang]} />
      </Window>}
    </Section>
  );
}

export default function Portfolio({ lang }: { lang: Language }) {
  const zh = lang === "zh";
  return (
    <div className="paper-background">
      <div className="portfolio">
        <Section id="about" lang={lang}>
          <ol className="route">
            <li>
              <img src="/landmarks/leifeng-pagoda.webp" width="64" height="64" alt={zh ? "西湖雷峰塔" : "Leifeng Pagoda"} />
              <strong>{zh ? "杭州" : "Hangzhou"}</strong>
              {zh ? "家乡 · 西湖" : "Hometown"}
            </li>
            <li>
              <img src="/landmarks/mcgraw-tower.webp" width="64" height="64" alt={zh ? "康奈尔大学麦格劳钟楼" : "McGraw Tower at Cornell"} />
              <strong>{zh ? "伊萨卡" : "Ithaca"}</strong>
              {zh ? "康奈尔大学" : "Cornell University"}
            </li>
            <li>
              <img src="/landmarks/golden-gate-bridge.webp" width="64" height="64" alt={zh ? "金门大桥" : "Golden Gate Bridge"} />
              <strong>{zh ? "湾区" : "Bay Area"}</strong>
              TikTok
            </li>
          </ol>
        </Section>
        <Research lang={lang} />
        <Section id="projects" lang={lang}>
          <div className="projects">
            {projects.map(({title, enTitle, icon: Icon, url, ...description}) => (
              <article key={title}>
                <span className="project-icon"><Icon aria-hidden="true" size={25} /></span>
                <div>
                  <h3>{url ? <a href={url} target="_blank" rel="noopener noreferrer">{title} <ArrowUpRight size={18}/></a> : (!zh && enTitle) || title}</h3>
                  <p>{description[lang]}</p>
                </div>
              </article>
            ))}
          </div>
        </Section>
        <Photos lang={lang} />
        <footer>
          <span>© {new Date().getFullYear()} Kaixiang Zhang</span>
          <Socials />
          <a className="back" href="#home">{zh ? "回到湖边" : "Back to the lake"} <ArrowUp size={18}/></a>
        </footer>
      </div>
    </div>
  );
}
