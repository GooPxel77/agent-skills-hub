import { RiScales3Line, RiCheckLine } from "@remixicon/react";
import { useCompare } from "../hooks/useCompare";
import { useI18n } from "../i18n/I18nContext";
import type { Skill } from "../types/skill";

interface Props {
  skill: Skill;
  size?: "sm" | "md";
  showLabel?: boolean;
}

export function CompareButton({ skill, size = "md", showLabel = false }: Props) {
  const { t } = useI18n();
  const { items, isInCompare, toggleCompare, maxCompare } = useCompare();
  const active = isInCompare(skill.id);
  const isFull = !active && items.length >= maxCompare;

  const sz = showLabel
    ? "min-h-11 px-4 rounded-lg"
    : size === "sm"
      ? "w-11 h-11 rounded"
      : "w-11 h-11 rounded-lg";
  const iconSz = size === "sm" ? "w-4 h-4" : "w-4.5 h-4.5";

  const label = active ? t("compare.added") : isFull ? t("compare.full") : t("compare.add");

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        if (!isFull) toggleCompare(skill);
      }}
      disabled={isFull}
      aria-pressed={active}
      aria-label={label}
      title={label}
      className={`
        ${sz} inline-flex items-center justify-center gap-1.5 border text-sm font-medium transition-all duration-200 ease-out cursor-pointer
        disabled:opacity-45 disabled:cursor-not-allowed
        ${
          active
            ? "bg-[var(--hover-surface)] text-[var(--ps-neon-cyan)] border-[var(--ps-neon-cyan)]/40"
            : "bg-[var(--ps-bg-elevated)] text-[var(--ps-text-secondary)] border-[var(--ps-border)] hover:border-[var(--ps-border-glow)] hover:text-[var(--ps-text-primary)]"
        }
      `}
    >
      {active ? <RiCheckLine className={iconSz} /> : <RiScales3Line className={iconSz} />}
      {showLabel && <span>{active ? t("compare.added") : t("compare.title")}</span>}
    </button>
  );
}
