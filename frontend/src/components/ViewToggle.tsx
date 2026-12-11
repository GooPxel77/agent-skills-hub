import { RiLayoutGridLine, RiListUnordered } from "@remixicon/react";
import { useI18n } from "../i18n/I18nContext";

interface Props {
  view: "card" | "table";
  onChange: (view: "card" | "table") => void;
}

export function ViewToggle({ view, onChange }: Props) {
  const { lang } = useI18n();
  const cardLabel = lang === "zh" ? "卡片视图" : "Card view";
  const tableLabel = lang === "zh" ? "表格视图" : "Table view";
  return (
    <div
      role="group"
      aria-label={lang === "zh" ? "切换视图" : "View mode"}
      className="flex shrink-0 rounded-lg overflow-hidden"
      style={{ border: "1px solid var(--ps-border)" }}
    >
      <button
        type="button"
        onClick={() => onChange("card")}
        aria-pressed={view === "card"}
        aria-label={cardLabel}
        className="min-w-11 min-h-11 flex items-center justify-center transition-all cursor-pointer"
        style={{
          background:
            view === "card"
              ? "var(--ps-gradient-neon)"
              : "var(--ps-bg-elevated)",
          color: view === "card" ? "var(--ps-on-selected)" : "var(--ps-text-secondary)",
        }}
        title={cardLabel}
      >
        <RiLayoutGridLine className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => onChange("table")}
        aria-pressed={view === "table"}
        aria-label={tableLabel}
        className="min-w-11 min-h-11 flex items-center justify-center transition-all cursor-pointer"
        style={{
          background:
            view === "table"
              ? "var(--ps-gradient-neon)"
              : "var(--ps-bg-elevated)",
          color: view === "table" ? "var(--ps-on-selected)" : "var(--ps-text-secondary)",
        }}
        title={tableLabel}
      >
        <RiListUnordered className="w-4 h-4" />
      </button>
    </div>
  );
}
