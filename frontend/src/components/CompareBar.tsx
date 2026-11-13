import { useLocation, useNavigate } from "react-router-dom";
import { RiCloseLine } from "@remixicon/react";
import { useCompare } from "../hooks/useCompare";
import { useI18n } from "../i18n/I18nContext";

export function CompareBar() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { items, removeFromCompare, clearCompare, maxCompare } = useCompare();

  if (items.length === 0 || pathname === "/compare") return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 backdrop-blur-xl" style={{ background: 'var(--surface-overlay)', borderTop: '1px solid var(--ps-border-glow)' }}>
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-0 overflow-x-auto">
          <span className="text-xs font-medium shrink-0" style={{ color: 'var(--ps-text-secondary)' }}>
            {t("compare.title")} ({items.length}/{maxCompare})
          </span>
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-1.5 pl-2.5 pr-1 py-1 ps-badge text-xs shrink-0"
            >
              <img src={item.author_avatar_url} alt="" className="w-4 h-4 rounded-full" />
              <span className="font-medium max-w-24 truncate" style={{ color: 'var(--ps-neon-cyan)' }}>{item.repo_name}</span>
              <button
                type="button"
                onClick={() => removeFromCompare(item.id)}
                aria-label={`${t("compare.remove")} ${item.repo_name}`}
                className="min-w-8 min-h-8 inline-flex items-center justify-center rounded-full cursor-pointer transition-colors hover:bg-[var(--ps-bg-elevated)]"
                style={{ color: 'var(--ps-text-muted)' }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--ps-neon-pink)'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--ps-text-muted)'}
              >
                <RiCloseLine className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={clearCompare}
            className="min-h-11 px-3 py-1.5 text-xs transition-colors cursor-pointer rounded-lg hover:bg-[var(--ps-bg-elevated)]"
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
            className="ps-btn ps-btn-primary text-xs"
          >
            {t("compare.button")}
          </button>
        </div>
      </div>
    </div>
  );
}
