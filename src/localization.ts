export type Language = "zh" | "en";
export type PlaceId = "about" | "work" | "archive" | "contact";

export const LANGUAGE_STORAGE_KEY = "kaixiang-language";

export type PlaceCopy = {
  landmark: string;
  mapLandmark: string;
  title: string;
  text: string;
};

export const PLACE_COPY = {
  zh: {
    about: {
      landmark: "保俶塔",
      mapLandmark: "保俶塔",
      title: "西湖到 Cayuga Lake，再到 Bay",
      text: "Cornell CS + Math；现在做推荐算法。",
    },
    work: {
      landmark: "曲院风荷",
      mapLandmark: "曲院风荷",
      title: "好项目",
      text: "",
    },
    archive: {
      landmark: "三潭印月",
      mapLandmark: "三潭印月",
      title: "研究存档",
      text: "两篇关于对话节奏与结构的研究。",
    },
    contact: {
      landmark: "集贤亭",
      mapLandmark: "集贤亭",
      title: "湖边见",
      text: "",
    },
  },
  en: {
    about: {
      landmark: "Baochu Pagoda",
      mapLandmark: "Baochu Pagoda",
      title: "West Lake to Cayuga Lake, then the Bay",
      text: "Cornell CS + Math; now working on recommender systems.",
    },
    work: {
      landmark: "Lotus in the Breeze at Quyuan",
      mapLandmark: "Quyuan Lotus",
      title: "Selected Work",
      text: "",
    },
    archive: {
      landmark: "Three Pools Mirroring the Moon",
      mapLandmark: "Three Pools",
      title: "Research Archive",
      text: "Two studies on conversational rhythm and structure.",
    },
    contact: {
      landmark: "Jixian Pavilion",
      mapLandmark: "Jixian Pavilion",
      title: "Meet by the Lake",
      text: "",
    },
  },
} as const satisfies Record<Language, Record<PlaceId, PlaceCopy>>;

export const UI_COPY = {
  zh: {
    languagePicker: "语言选择",
    chineseOption: "中文",
    englishOption: "英文",
    mapLabel: "西湖探索地图",
    landmarksLabel: "西湖地标",
    visitedSuffix: "，已到访",
    hotspotSeparator: "，",
    closeLabel: "返回湖面",
    linksLabel: (title: string) => `${title} 链接`,
    journey: {
      westLake: "西湖",
      to: "到",
      cayugaLake: "Cayuga Lake",
      thenTo: "再到",
      bay: "Bay",
    },
    poemKicker: "湖上诗笺",
    homeLabel: "返回主页",
    homePrimary: "归岸",
    homeSecondary: "HOME",
    figcaption: "使用原仓库西湖轮廓的互动地图。选择地标，或点击湖面移动小舟。",
    sideStageLabel: "个人介绍与地点详情",
    hint: "点湖面行舟，或选择一处地标。",
    movingStatus: "小舟正在移动",
    mapOpenStatus: "地图已打开",
    arrivedStatus: (landmark: string) => `已抵达${landmark}`,
  },
  en: {
    languagePicker: "Language selection",
    chineseOption: "Chinese",
    englishOption: "English",
    mapLabel: "Explore West Lake",
    landmarksLabel: "West Lake landmarks",
    visitedSuffix: ", visited",
    hotspotSeparator: ", ",
    closeLabel: "Back to the lake",
    linksLabel: (title: string) => `${title} links`,
    journey: {
      westLake: "West Lake",
      to: "to",
      cayugaLake: "Cayuga Lake",
      thenTo: "then to",
      bay: "the Bay",
    },
    poemKicker: "POETRY BY THE LAKE",
    homeLabel: "Return home",
    homePrimary: "RETURN",
    homeSecondary: "HOME",
    figcaption: "An interactive map shaped from the original West Lake outline. Choose a landmark, or click the water to move the boat.",
    sideStageLabel: "About and place details",
    hint: "Click the lake to sail, or choose a landmark.",
    movingStatus: "The boat is moving",
    mapOpenStatus: "The map is open",
    arrivedStatus: (landmark: string) => `Arrived at ${landmark}`,
  },
} as const;
