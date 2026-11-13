import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  RiDashboardLine,
  RiSearch2Line,
  RiArrowRightSLine,
  RiBookmarkLine,
} from "@remixicon/react";
import { BrandLogo } from "./icons/BrandLogo";
import { LanguageToggle } from "./LanguageToggle";
import { ThemeToggle } from "./ThemeToggle";
import { useI18n } from "../i18n/I18nContext";

interface Props {
  /** Show tab navigation (only on Home page) */
  showTabs?: boolean;
  tab?: "overview" | "explore" | "favorites";
  onTabChange?: (tab: "overview" | "explore" | "favorites") => void;
  /** Breadcrumb items for detail pages */
  breadcrumb?: { label: string }[];
}

export function SiteHeader({ showTabs, tab, onTabChange, breadcrumb }: Props) {
  const { t, lang } = useI18n();
  const subNavRef = useRef<HTMLDivElement>(null);
  const [navScroll, setNavScroll] = useState({ left: false, right: false });
  const prefersReducedMotion = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  // Sub-nav scroll indicator
  useEffect(() => {
    const el = subNavRef.current;
    if (!el) return;
    const check = () => {
      setNavScroll({
        left: el.scrollLeft > 4,
        right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
      });
    };
    check();
    el.addEventListener("scroll", check, { passive: true });
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => { el.removeEventListener("scroll", check); ro.disconnect(); };
  }, [tab]);

  return (
    <header className="sticky top-0 z-30 backdrop-blur-xl" style={{ background: 'color-mix(in srgb, var(--bg-surface) 90%, transparent)', borderBottom: '1px solid var(--border-subtle)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2">
        <div className="flex items-center justify-between gap-2 mb-1">
          <div className="min-w-0">
            <Link to="/" className="inline-flex max-w-full items-center gap-2.5 sm:gap-3 group">
              <BrandLogo className="w-6 h-6 sm:w-7 sm:h-7 shrink-0 transition-transform duration-200 group-hover:scale-105" />
              <h1 className="text-base sm:text-xl font-bold leading-none tracking-tight flex items-center" style={{ color: 'var(--ps-text-primary)' }}>
                <span className="truncate group-hover:opacity-80 transition-opacity ps-neon-text">Agent Skills Hub</span>
              </h1>
            </Link>
            <p className="text-xs sm:text-sm mt-1 hidden lg:block" style={{ color: 'var(--ps-text-secondary)' }}>
              {t("header.subtitle")}
            </p>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              to="/about"
              className="hidden sm:inline-flex min-h-11 items-center text-sm font-medium transition-colors px-2.5 py-1 rounded cursor-pointer hover:text-[var(--ps-neon-cyan)]"
              style={{ color: 'var(--ps-text-secondary)' }}
            >
              {lang === "zh" ? "关于" : "About"}
            </Link>
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </div>

        {/* Tab Navigation or Breadcrumb */}
        {showTabs && onTabChange ? (
          <div className="-mb-2">
            <div role="tablist" aria-label={lang === "zh" ? "主视图切换" : "Main views"} className="flex items-center gap-1 pb-0" style={{ borderBottom: '1px solid var(--ps-border)' }}>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "overview"}
                onClick={() => onTabChange("overview")}
                className={`min-h-11 px-3 sm:px-4 py-2 sm:py-2.5 text-sm font-medium border-b-2 transition-colors cursor-pointer ${tab === "overview"
                  ? "text-[var(--ps-neon-cyan)]"
                  : "border-transparent hover:opacity-80"
                  }`}
                style={{
                  borderBottomColor: tab === "overview" ? 'var(--ps-neon-cyan)' : 'transparent',
                  color: tab === "overview" ? 'var(--ps-neon-cyan)' : 'var(--ps-text-secondary)',
                }}
              >
                <RiDashboardLine className="w-4 h-4 inline -mt-0.5 mr-1" />
                {t("tab.overview")}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "explore"}
                onClick={() => onTabChange("explore")}
                className="min-h-11 px-3 sm:px-4 py-2 sm:py-2.5 text-sm font-medium border-b-2 transition-colors cursor-pointer"
                style={{
                  borderBottomColor: tab === "explore" ? 'var(--ps-neon-cyan)' : 'transparent',
                  color: tab === "explore" ? 'var(--ps-neon-cyan)' : 'var(--ps-text-secondary)',
                }}
              >
                <RiSearch2Line className="w-4 h-4 inline -mt-0.5 mr-1" />
                {t("tab.explore")}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "favorites"}
                onClick={() => onTabChange("favorites")}
                className="min-h-11 px-3 sm:px-4 py-2 sm:py-2.5 text-sm font-medium border-b-2 transition-colors cursor-pointer"
                style={{
                  borderBottomColor: tab === "favorites" ? 'var(--ps-neon-cyan)' : 'transparent',
                  color: tab === "favorites" ? 'var(--ps-neon-cyan)' : 'var(--ps-text-secondary)',
                }}
              >
                <RiBookmarkLine className="w-4 h-4 inline -mt-0.5 mr-1" />
                {t("tab.favorites") || "Saved"}
              </button>
            </div>
            {/* Section quick navigation (overview tab only) */}
            {tab === "overview" && (
              <div className="relative">
                {navScroll.left && (
                  <div className="absolute left-0 top-0 bottom-0 w-8 z-10 pointer-events-none" style={{ background: 'linear-gradient(to right, var(--ps-bg-base), transparent)' }} />
                )}
                <div ref={subNavRef} className="flex items-center gap-1.5 py-2 overflow-x-auto scrollbar-hide">
                  {[
                    { id: "new-this-week", label: lang === "zh" ? "本周最新" : "New" },
                    { id: "picks", label: lang === "zh" ? "精选推荐" : "Picks" },
                    { id: "categories", label: lang === "zh" ? "协议分类" : "Categories" },
                    { id: "scenarios", label: lang === "zh" ? "工作流" : "Workflows" },
                    { id: "add-skill", label: lang === "zh" ? "添加技能" : "Add Skill" },
                  ].map((sec) => (
                    <button
                      type="button"
                      key={sec.id}
                      onClick={() => {
                        const el = document.getElementById(sec.id);
                        if (el) {
                          el.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
                          if (!prefersReducedMotion) {
                            el.classList.add("animate-glow-pulse");
                            setTimeout(() => el.classList.remove("animate-glow-pulse"), 1800);
                          }
                        }
                      }}
                      className="px-2.5 py-1 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer text-[var(--ps-text-secondary)] hover:text-[var(--ps-neon-cyan)] hover:bg-[var(--hover-surface)]"
                    >
                      {sec.label}
                    </button>
                  ))}
                </div>
                {navScroll.right && (
                  <div className="absolute right-0 top-0 bottom-0 w-8 z-10 pointer-events-none" style={{ background: 'linear-gradient(to left, var(--ps-bg-base), transparent)' }} />
                )}
              </div>
            )}
          </div>
        ) : breadcrumb && breadcrumb.length > 0 ? (
          <div className="flex items-center gap-2 text-sm -mb-2 pb-2" style={{ borderBottom: '1px solid var(--ps-border)' }}>
            <Link to="/" className="transition-colors" style={{ color: 'var(--ps-text-muted)' }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'var(--ps-neon-cyan)'}
              onMouseLeave={(e) => e.currentTarget.style.color = 'var(--ps-text-muted)'}
            >
              {t("tab.overview")}
            </Link>
            {breadcrumb.map((item, i) => (
              <span key={i} className="flex items-center gap-2">
                <RiArrowRightSLine className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--ps-text-muted)' }} />
                <span className="font-medium truncate" style={{ color: 'var(--ps-text-primary)' }}>{item.label}</span>
              </span>
            ))}
          </div>
        ) : null}
      </div>
      {/* Bottom neon line */}
      <div className="ps-divider" />
    </header>
  );
}
