import { useEffect, useState } from "react";

export type Language = "zh" | "en";

export function usePreference<T extends string>(key: string, initial: T, alternate: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      return localStorage.getItem(key) === alternate ? alternate : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Preferences still work for this page when storage is disabled.
    }
  }, [key, value]);
  return [value, () => setValue(old => old === initial ? alternate : initial)] as const;
}

export const sections = [
  { id: "home", zh: "首页", en: "Home" },
  { id: "about", zh: "关于我", en: "About" },
  { id: "research", zh: "论文", en: "Research" },
  { id: "projects", zh: "有趣的经历", en: "Fun Experiences" },
  { id: "photos", zh: "随拍", en: "Photos" },
] as const;
