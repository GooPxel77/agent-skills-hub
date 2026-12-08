import { memo } from "react";
import { Link } from "react-router-dom";
import {
  RiServerLine,
  RiCpuLine,
  RiToolsLine,
  RiSparklingLine,
  RiPlugLine,
  RiBox3Line,
  RiStarFill,
  RiCalendarLine,
} from "@remixicon/react";
import type { Skill, SkillsQueryParams } from "../types/skill";
import { timeAgo } from "../utils/time";
import { FavoriteButton } from "./FavoriteButton";
import { CompareButton } from "./CompareButton";
import { useI18n } from "../i18n/I18nContext";

interface Props {
  skill: Skill;
  sortBy?: SkillsQueryParams["sort_by"];
  onSelect?: (skill: Skill) => void;
  onShowDetail?: (skill: Skill) => void;
}

function getCategoryIcon(category: string) {
  const cat = category?.toLowerCase();
  if (cat === "mcp-server") return <RiServerLine className="w-4 h-4 text-[var(--ps-neon-cyan)]" />;
  if (cat === "claude-skill" || cat === "codex-skill") return <RiCpuLine className="w-4 h-4 text-[var(--ps-neon-cyan)]" />;
  if (cat === "agent-tool") return <RiToolsLine className="w-4 h-4 text-[var(--ps-neon-cyan)]" />;
  if (cat === "ai-skill") return <RiSparklingLine className="w-4 h-4 text-[var(--ps-neon-cyan)]" />;
  if (cat === "llm-plugin" || cat === "youmind-plugin") return <RiPlugLine className="w-4 h-4 text-[var(--ps-neon-cyan)]" />;
  return <RiBox3Line className="w-4 h-4 text-[var(--ps-text-muted)]" />;
}

export const SkillCard = memo(function SkillCard({ skill, sortBy }: Props) {
  const { t, lang } = useI18n();
  let metric: string | undefined;
  if (sortBy === "score") metric = `${t("table.score")} · ${skill.score?.toFixed(1) ?? "—"}`;
  if (sortBy === "quality_score") metric = `${t("sort.qualityScore")} · ${skill.quality_score?.toFixed(1) ?? "—"}`;
  if (sortBy === "star_momentum") metric = `${t("sort.momentum")} · ${(skill.star_momentum ?? 0).toFixed(3)}`;
  if (sortBy === "created_at") metric = `${lang === "zh" ? "创建" : "Created"} · ${timeAgo(skill.created_at, lang)}`;
  return (
    <div
      className="group relative p-4 rounded-[var(--ps-radius-card)] border border-[var(--ps-border)] bg-[var(--ps-bg-card)] hover:border-[var(--ps-border-glow)] transition-all duration-300 cursor-pointer flex flex-col h-full"
    >
      {/* Top row: Category icon, Name & Favorite */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="shrink-0 flex items-center justify-center w-8 h-8 rounded-lg bg-[var(--ps-bg-elevated)] border border-[var(--ps-border)]">
            {getCategoryIcon(skill.category)}
          </div>
          <h3
            className="font-semibold text-base text-[var(--ps-text-primary)] group-hover:text-[var(--ps-neon-cyan)] transition-colors truncate"
          >
            <Link to={`/skill/${skill.repo_full_name}`} className="after:absolute after:inset-0 after:rounded-[var(--ps-radius-card)]">{skill.repo_name}</Link>
          </h3>
        </div>
        <div onClick={(e) => e.stopPropagation()} className="relative z-10 shrink-0 flex items-center gap-1">
          <CompareButton skill={skill} size="sm" />
          <FavoriteButton skillId={skill.id} size="sm" />
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-[var(--ps-text-secondary)] line-clamp-2 leading-relaxed mb-3 min-h-10">
        {skill.description || (lang === "zh" ? "暂无项目简介" : "No description provided.")}
      </p>

      {metric && <span className="mb-2 text-xs font-medium text-[var(--ps-text-secondary)]">{metric}</span>}

      {/* Footer Meta Row: Author & Repository metrics */}
      <div className="flex items-center justify-between gap-2 mt-auto pt-2 border-t border-[var(--ps-border)] text-xs text-[var(--ps-text-muted)]">
        {/* Author */}
        <div className="flex items-center gap-2 min-w-0">
          <img 
            src={skill.author_avatar_url} 
            alt={skill.author_name} 
            loading="lazy" 
            width={16} 
            height={16} 
            className="w-4 h-4 rounded-full shrink-0 border border-[var(--ps-border)]" 
          />
          <span className="truncate">{skill.author_name}</span>
        </div>

        {/* Stars and Update Date */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="flex items-center gap-1">
            <RiStarFill className="w-3.5 h-3.5 text-[var(--ps-neon-amber)]" />
            {skill.stars >= 1000 ? `${(skill.stars / 1000).toFixed(1)}k` : skill.stars}
          </span>
          {skill.last_commit_at && (
            <span className="flex items-center gap-1">
              <RiCalendarLine className="w-3.5 h-3.5 text-[var(--ps-text-muted)]" />
              <span title={lang === "zh" ? "最近提交" : "Last commit"}>{timeAgo(skill.last_commit_at, lang)}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
});

