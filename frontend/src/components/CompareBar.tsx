import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { RiCloseLine } from "@remixicon/react";
import { useCompare } from "../hooks/useCompare";
import { useI18n } from "../i18n/I18nContext";

export function CompareBar() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { items, removeFromCompare, clearCompare, maxCompare } = useCompare();
  const barRef = useRef<HTMLDivElement>(null);
  const visible = items.length > 0 && pathname !== "/compare" && !pathname.startsWith("/admin");

  useLayoutEffect(() => {
    if (!visible || !barRef.current) return;
    const body = document.body;
    const root = document.documentElement;
    const previousPadding = body.style.paddingBottom;
    const updateReservedSpace = () => {
      const height = barRef.current?.getBoundingClientRect().height ?? 0;
      body.style.paddingBottom = `${height + 16}px`;
      root.style.setProperty("--compare-bar-height", `${height}px`);
    };
    updateReservedSpace();
    const observer = new ResizeObserver(updateReservedSpace);
    observer.observe(barRef.current);
    window.addEventListener("resize", updateReservedSpace);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateReservedSpace);
      body.style.paddingBottom = previousPadding;
      root.style.removeProperty("--compare-bar-height");
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={barRef}
      role="region"
      aria-label={t("compare.title")}
      className="fixed bottom-0 left-0 right-0 z-50 backdrop-blur-xl"
      style={{
        background: 'var(--surface-overlay)',
        borderTop: '1px solid var(--ps-border-glow)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      <div className="max-w-7xl mx-auto min-w-0 px-3 sm:px-4 pt-2 pb-2 sm:py-2.5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span className="text-xs font-medium shrink-0" style={{ color: 'var(--ps-text-secondary)' }}>
            {t("compare.title")} ({items.length}/{maxCompare})
          </span>
          <div className="flex min-w-0 items-center gap-2 overflow-x-auto scrollbar-hide" aria-label={t("compare.title")}>
            {items.map((item) => (
              <div
                key={item.id}
                className="flex shrink-0 items-center gap-1.5 pl-2.5 pr-1 py-1 ps-badge text-xs"
              >
                <img src={item.author_avatar_url} alt="" className="hidden w-4 h-4 rounded-full sm:block" />
                <span className="max-w-24 truncate font-medium" style={{ color: 'var(--ps-neon-cyan)' }}>{item.repo_name}</span>
                <button
                  type="button"
                  onClick={() => removeFromCompare(item.id)}
                  aria-label={`${t("compare.remove")} ${item.repo_name}`}
                  className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-full cursor-pointer transition-colors hover:bg-[var(--ps-bg-elevated)]"
                  style={{ color: 'var(--ps-text-muted)' }}
                  onMouseEnter={(e) => e.currentTarget.style.color = 'var(--ps-neon-pink)'}
                  onMouseLeave={(e) => e.currentTarget.style.color = 'var(--ps-text-muted)'}
                >
                  <RiCloseLine className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
          <button
            type="button"
            onClick={clearCompare}
            className="min-h-11 flex-1 sm:flex-none px-3 py-1.5 text-xs transition-colors cursor-pointer rounded-lg hover:bg-[var(--ps-bg-elevated)]"
            style={{ color: 'var(--ps-text-secondary)' }}
            onMouseEnter={(e) => e.currentTarget.style.color = 'var(--ps-neon-pink)'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--ps-text-secondary)'}
          >
            {t("compare.clear")}
          </button>
          <button
            type="button"
            onClick={() => {
              const ids = items.map((i) => i.id).join(",");
              navigate(`/compare?ids=${ids}`);
            }}
            disabled={items.length < 2}
            className="ps-btn ps-btn-primary flex-1 sm:flex-none text-xs"
          >
            {t("compare.button")}
          </button>
        </div>
      </div>
    </div>
  );
}
