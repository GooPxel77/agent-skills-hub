import { Link } from "react-router-dom";
import { RiExternalLinkLine } from "@remixicon/react";
import { useI18n } from "../i18n/I18nContext";
import type { Skill } from "../types/skill";
import { isNew, timeAgo } from "../utils/time";
import { ScoreBadge } from "./ScoreBadge";
import { CompareButton } from "./CompareButton";
import { FavoriteButton } from "./FavoriteButton";
import { getCategoryLabel } from "../data/categories";
import { getTier } from "../utils/scores";

interface Props {
  skills: Skill[];
  onSelect?: (skill: Skill) => void;
  onShowDetail?: (skill: Skill) => void;
}

export function SkillTable({ skills }: Props) {
  const { t, lang } = useI18n();

  return (
    <div className="relative overflow-x-auto ps-card border border-[var(--ps-border)] rounded-[var(--ps-radius-card)]">
      <table className="w-full min-w-[560px] text-sm">
        <thead>
          <tr className="border-b border-[var(--ps-border)] text-left text-[var(--ps-text-secondary)]">
            <th className="px-4 py-3 font-medium">{t("table.score")}</th>
            <th className="px-4 py-3 font-medium">{t("table.name")}</th>
            <th className="px-4 py-3 font-medium hidden md:table-cell">{t("table.category")}</th>
            <th className="px-4 py-3 font-medium hidden lg:table-cell">{t("table.quality")}</th>
            <th className="px-4 py-3 font-medium text-right">{t("table.stars")}</th>
            <th className="px-4 py-3 font-medium text-right hidden sm:table-cell">{t("table.momentum")}</th>
            <th className="px-4 py-3 font-medium text-right hidden md:table-cell">{t("table.updated")}</th>
            <th className="px-3 py-3 font-medium text-right"><span className="sr-only">{t("table.actions")}</span></th>
          </tr>
        </thead>
        <tbody>
          {skills.map((skill) => (
              <tr
                key={skill.id}
                className="border-b border-[var(--ps-border)] last:border-0 hover:bg-[var(--hover-surface)] transition-colors"
              >
                <td className="px-4 py-3">
                  <ScoreBadge score={skill.score} size="sm" showTier />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <Link
                      to={`/skill/${skill.repo_full_name}`}
                      className="font-medium text-[var(--ps-text-primary)] hover:text-[var(--ps-neon-cyan)] hover:underline transition-colors"
                    >
                      {skill.repo_name}
                    </Link>
                    <a
                      href={skill.repo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${skill.repo_name} GitHub`}
                      className="min-w-7 min-h-7 inline-flex items-center justify-center text-[var(--ps-text-muted)] hover:text-[var(--ps-neon-cyan)] transition-colors p-1"
                    >
                      <RiExternalLinkLine className="w-3.5 h-3.5" />
                    </a>
                    {isNew(skill.first_seen) && (
                      <span className="ps-badge ps-badge-new text-[11px]">{t("badge.new")}</span>
                    )}
                  </div>
                  <div className="text-xs text-[var(--ps-text-muted)] mt-0.5">{skill.author_name}</div>
                </td>
                <td className="px-4 py-3 hidden md:table-cell">
                  <span className="ps-badge text-xs">
                    {getCategoryLabel(skill.category, lang)}
                  </span>
                </td>
                <td className="px-4 py-3 hidden lg:table-cell">
                  <div className="flex items-center gap-1">
                    <div className="w-16 h-1.5 bg-[var(--ps-bg-elevated)] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          skill.quality_score >= 70 ? "bg-[var(--ps-neon-green)]" : skill.quality_score >= 40 ? "bg-[var(--ps-neon-cyan)]" : "bg-[var(--ps-text-muted)]"
                        }`}
                        style={{ width: `${Math.min(skill.quality_score, 100)}%` }}
                      />
                    </div>
                    <span className="text-xs text-[var(--ps-text-secondary)] tabular-nums w-6">{Math.round(skill.quality_score)}</span>
                    <span className="text-[11px] font-bold text-[var(--ps-text-muted)]">{getTier(skill.quality_score)}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-[var(--ps-text-primary)]">{skill.stars.toLocaleString()}</td>
                <td className="px-4 py-3 text-right hidden sm:table-cell">
                  {skill.star_momentum >= 0.05 ? (
                    <span className="ps-badge ps-badge-new gap-0.5 text-[11px] font-semibold">
                      <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 15l7-7 7 7" />
                      </svg>
                      {lang === "zh" ? "热门" : "HOT"}
                    </span>
                  ) : skill.star_momentum > 0 ? (
                    <span className="text-[var(--ps-neon-cyan)]">
                      <svg className="w-3 h-3 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 15l7-7 7 7" />
                      </svg>
                    </span>
                  ) : (
                    <span className="text-[var(--ps-text-muted)] text-xs">-</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right text-[var(--ps-text-muted)] hidden md:table-cell">
                  {timeAgo(skill.last_commit_at, lang)}
                </td>
                <td className="px-3 py-3 text-right">
                  <div className="inline-flex items-center justify-end gap-1">
                    <CompareButton skill={skill} size="sm" />
                    <FavoriteButton skillId={skill.id} size="sm" />
                  </div>
                </td>
              </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
