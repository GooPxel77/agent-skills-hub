import { RiArrowDownSLine, RiArrowUpSLine } from "@remixicon/react";
import { useI18n } from "../i18n/I18nContext";
import type { SkillsQueryParams } from "../types/skill";

interface Props {
  sortBy: string;
  sortOrder: string;
  onSortByChange: (value: SkillsQueryParams["sort_by"]) => void;
  onSortOrderChange: (value: "asc" | "desc") => void;
}

export function SortControls({
  sortBy,
  sortOrder,
  onSortByChange,
  onSortOrderChange,
}: Props) {
  const { t, lang } = useI18n();
  return (
    <div className="flex min-w-0 flex-1 items-center gap-2 sm:flex-none">
      <select
        aria-label={lang === "zh" ? "排序方式" : "Sort by"}
        value={sortBy}
        onChange={(e) =>
          onSortByChange(e.target.value as SkillsQueryParams["sort_by"])
        }
        className="ps-input min-h-11 min-w-0 flex-1 cursor-pointer px-3 sm:w-auto sm:flex-none"
      >
        <option value="last_commit_at">{lang === "zh" ? "最近更新" : "Last Updated"}</option>
        <option value="stars">{lang === "zh" ? "GitHub 星标" : "GitHub Stars"}</option>
        <option value="score">{lang === "zh" ? "复用评分" : "Reuse Score"}</option>
        <option value="quality_score">{t("sort.qualityScore")}</option>
        <option value="star_momentum">{t("sort.momentum")}</option>
        <option value="created_at">{lang === "zh" ? "创建时间" : "Created"}</option>
      </select>
      <button
        type="button"
        onClick={() => onSortOrderChange(sortOrder === "desc" ? "asc" : "desc")}
        className="min-w-11 min-h-11 flex items-center justify-center rounded-lg transition-all cursor-pointer"
        style={{
          background: "var(--ps-bg-elevated)",
          border: "1px solid var(--ps-border)",
          color: "var(--ps-text-secondary)",
        }}
        aria-label={sortOrder === "desc" ? (lang === "zh" ? "降序排列" : "Sort descending") : (lang === "zh" ? "升序排列" : "Sort ascending")}
        title={sortOrder === "desc" ? "Descending" : "Ascending"}
      >
        {sortOrder === "desc" ? (
          <RiArrowDownSLine className="w-4 h-4" />
        ) : (
          <RiArrowUpSLine className="w-4 h-4" />
        )}
      </button>
    </div>
  );
}
