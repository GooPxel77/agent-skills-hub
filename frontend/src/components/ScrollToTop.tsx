import { useEffect, useState } from "react";
import { RiArrowUpLine } from "@remixicon/react";
import { useI18n } from "../i18n/I18nContext";

export function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const { lang } = useI18n();

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 500);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  const reducedMotion = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" })}
      className="fixed right-4 w-11 h-11 rounded-full flex items-center justify-center transition-all z-30 cursor-pointer hover:scale-105"
      style={{
        bottom: "calc(1.5rem + var(--compare-bar-height, 3.5rem))",
        background: "var(--ps-bg-surface)",
        border: "1px solid var(--ps-border-glow)",
        color: "var(--ps-neon-cyan)",
        boxShadow: "var(--ps-shadow-soft)",
      }}
      aria-label={lang === "zh" ? "返回顶部" : "Scroll to top"}
      title={lang === "zh" ? "返回顶部" : "Scroll to top"}
    >
      <RiArrowUpLine className="w-5 h-5" />
    </button>
  );
}
