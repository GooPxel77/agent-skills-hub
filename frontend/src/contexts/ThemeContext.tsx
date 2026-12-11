import { useEffect, useState, type ReactNode } from "react";
import { ThemeContext, type ThemeSetting } from "./themeStore";

function getInitialSetting(): ThemeSetting {
  try { return localStorage.getItem("theme") === "dark" ? "dark" : "light"; }
  catch { return "light"; }
}
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [setting, setSetting] = useState<ThemeSetting>(getInitialSetting);
  useEffect(() => {
    document.documentElement.dataset.theme = setting;
    document.documentElement.classList.toggle("dark", setting === "dark");
    document.documentElement.style.colorScheme = setting;
    try { localStorage.setItem("theme", setting); } catch { /* Storage may be unavailable. */ }
  }, [setting]);
  return <ThemeContext.Provider value={{ setting, effective: setting, setSetting }}>{children}</ThemeContext.Provider>;
}
