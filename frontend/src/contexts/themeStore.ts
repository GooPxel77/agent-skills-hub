import { createContext, useContext } from "react";

export type ThemeSetting = "light" | "dark";

export interface ThemeCtx {
  setting: ThemeSetting;
  effective: ThemeSetting;
  setSetting: (setting: ThemeSetting) => void;
}

export const ThemeContext = createContext<ThemeCtx>(null!);

export const useTheme = () => useContext(ThemeContext);
