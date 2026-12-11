import { useI18n } from "../i18n/I18nContext";
import { getScoreColor, getTier } from "../utils/scores";

interface Props {
  score: number;
  className?: string;
  /** @deprecated kept for backward compatibility — no visual effect */
  size?: "sm" | "md" | "lg";
  /** @deprecated kept for backward compatibility — no visual effect */
  showTier?: boolean;
}

export function ScoreBadge({ score, className = "" }: Props) {
  const { t } = useI18n();
  if (!score || score <= 0) return null;
  
  const colorClass = getScoreColor(score);

  return (
    <span className={`inline-flex items-center gap-1 font-medium ${colorClass} ${className}`}>
      {score.toFixed(0)} {t("score.reuse")}
    </span>
  );
}

export function QualityBadge({ score }: { score: number }) {
  const { t } = useI18n();
  if (!score || score <= 0) return null;
  const tier = getTier(score);
  return (
    <span className="px-1.5 py-0.5 text-[11px] font-bold rounded text-[var(--ps-text-muted)] border border-[var(--ps-border)]">
      {t("score.documentationQuality")}: {tier}
    </span>
  );
}
