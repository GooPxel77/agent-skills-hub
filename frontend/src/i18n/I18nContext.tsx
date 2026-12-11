import { createContext, useContext } from "react";
import type { Lang, TransKey } from "./translations";

export interface I18nCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: TransKey) => string;
}

export const I18nContext = createContext<I18nCtx>(null!);

export const useI18n = () => useContext(I18nContext);
