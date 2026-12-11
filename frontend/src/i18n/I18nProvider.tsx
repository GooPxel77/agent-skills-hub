import { useEffect, useState, type ReactNode } from "react";
import { I18nContext } from "./I18nContext";
import { translations, type Lang, type TransKey } from "./translations";

function getInitialLanguage(): Lang {
  try {
    return localStorage.getItem("lang") === "zh" ? "zh" : "en";
  } catch {
    return "en";
  }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(getInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  }, [lang]);

  const switchLang = (nextLanguage: Lang) => {
    setLang(nextLanguage);
    try {
      localStorage.setItem("lang", nextLanguage);
    } catch {
      // The language still applies for the current session.
    }
  };

  const t = (key: TransKey) => translations[lang][key] || key;

  return (
    <I18nContext.Provider value={{ lang, setLang: switchLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}
