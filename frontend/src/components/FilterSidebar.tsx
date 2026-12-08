import { useI18n } from "../i18n/I18nContext";
import type { CategoryCount, SkillsQueryParams } from "../types/skill";
import { getScoreColor } from "./ScoreBadge";

interface Props {
  params: SkillsQueryParams;
  onUpdate: (update: Partial<SkillsQueryParams>) => void;
  categories: CategoryCount[];
}

const TIERS = ["S", "A", "B", "C", "D"] as const;
const TIER_SCORES = [80, 65, 50, 35, 0];
const STAR_PRESETS = [
  { label: "100+", value: 100 },
  { label: "500+", value: 500 },
  { label: "1k+", value: 1000 },
  { label: "5k+", value: 5000 },
];

export function FilterSidebar({ params, onUpdate, categories }: Props) {
  const { t } = useI18n();

  const selectedTiers = params.quality_tiers ? params.quality_tiers.split(",") : [];

  const toggleTier = (tier: string) => {
    const current = new Set(selectedTiers);
    if (current.has(tier)) {
      current.delete(tier);
    } else {
      current.add(tier);
    }
    const value = current.size > 0 ? Array.from(current).join(",") : undefined;
    onUpdate({ quality_tiers: value });
  };

  const setMinStars = (value: number | undefined) => {
    onUpdate({ min_stars: params.min_stars === value ? undefined : value });
  };

  return (
    <aside className="w-full lg:w-56 shrink-0 space-y-5">
      {/* Quality Grade */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--ps-neon-cyan)' }}>
          {t("filter.qualityGrade")}
        </h4>
        <div className="space-y-1">
          {TIERS.map((tier, i) => (
            <label
              key={tier}
              className="flex items-center gap-2 min-h-11 py-1 px-2 rounded-md cursor-pointer transition-colors"
              style={{ color: 'var(--ps-text-secondary)' }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'var(--ps-bg-elevated)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <input
                type="checkbox"
                checked={selectedTiers.includes(tier)}
                onChange={() => toggleTier(tier)}
                className="w-3.5 h-3.5 rounded cursor-pointer accent-cyan-400"
              />
              <span className={`px-1.5 py-0.5 text-[10px] font-bold rounded ${getScoreColor(TIER_SCORES[i])}`}>
                {tier}
              </span>
              <span className="text-xs" style={{ color: 'var(--ps-text-muted)' }}>
                {tier === "S" ? "≥80" : tier === "A" ? "65-79" : tier === "B" ? "50-64" : tier === "C" ? "35-49" : "<35"}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Stars Range */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--ps-neon-cyan)' }}>
          {t("filter.starsRange")}
        </h4>
        <div className="flex flex-wrap gap-1">
          {STAR_PRESETS.map(({ label, value }) => (
            <button
              type="button"
              key={value}
              onClick={() => setMinStars(value)}
              aria-pressed={params.min_stars === value}
              className="min-h-10 lg:min-h-8 px-3 py-1 rounded-full text-xs transition-colors cursor-pointer"
              style={{
                background: params.min_stars === value ? 'var(--ps-gradient-neon)' : 'var(--ps-bg-elevated)',
                color: params.min_stars === value ? 'var(--ps-on-selected)' : 'var(--ps-text-secondary)',
                border: params.min_stars === value ? '1px solid transparent' : '1px solid var(--ps-border)',
                fontWeight: params.min_stars === value ? 600 : 400,
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Category */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--ps-neon-cyan)' }}>
          {t("table.category")}
        </h4>
        <div className="space-y-0.5 max-h-56 overflow-y-auto">
          <button
            type="button"
            onClick={() => onUpdate({ category: undefined })}
            aria-pressed={!params.category}
            className="w-full min-h-10 lg:min-h-8 text-left px-2.5 py-1.5 text-xs rounded transition-colors cursor-pointer flex items-center"
            style={{
              color: !params.category ? 'var(--ps-neon-cyan)' : 'var(--ps-text-secondary)',
              background: !params.category ? 'var(--hover-surface)' : 'transparent',
              fontWeight: !params.category ? 500 : 400,
            }}
          >
            {t("filter.all")}
          </button>
          {categories.map((cat) => (
            <button
              type="button"
              key={cat.name}
              onClick={() => onUpdate({ category: params.category === cat.name ? undefined : cat.name })}
              aria-pressed={params.category === cat.name}
              className="w-full min-h-10 lg:min-h-8 text-left px-2.5 py-1.5 text-xs rounded transition-colors cursor-pointer flex items-center justify-between gap-2"
              style={{
                color: params.category === cat.name ? 'var(--ps-neon-cyan)' : 'var(--ps-text-secondary)',
                background: params.category === cat.name ? 'var(--hover-surface)' : 'transparent',
                fontWeight: params.category === cat.name ? 500 : 400,
              }}
            >
              <span className="truncate">{cat.name}</span>
              <span className="text-[10px] shrink-0" style={{ color: 'var(--ps-text-muted)' }}>{cat.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Size */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--ps-neon-cyan)' }}>
          {t("explore.size").replace(":", "")}
        </h4>
        <div className="flex flex-wrap gap-1">
          {["micro", "small", "medium", "large"].map((s) => (
            <button
              type="button"
              key={s}
              onClick={() => onUpdate({ size_category: params.size_category === s ? undefined : s })}
              aria-pressed={params.size_category === s}
              className="min-h-10 lg:min-h-8 px-3 py-1 rounded-full text-xs transition-colors cursor-pointer"
              style={{
                background: params.size_category === s ? 'var(--ps-gradient-neon)' : 'var(--ps-bg-elevated)',
                color: params.size_category === s ? 'var(--ps-on-selected)' : 'var(--ps-text-secondary)',
                border: params.size_category === s ? '1px solid transparent' : '1px solid var(--ps-border)',
                fontWeight: params.size_category === s ? 600 : 400,
              }}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Platform */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--ps-neon-cyan)' }}>
          {t("explore.platform").replace(":", "")}
        </h4>
        <div className="flex flex-wrap gap-1">
          {["python", "node", "go", "docker", "claude", "mcp"].map((p) => (
            <button
              type="button"
              key={p}
              onClick={() => onUpdate({ platform: params.platform === p ? undefined : p })}
              aria-pressed={params.platform === p}
              className="min-h-10 lg:min-h-8 px-3 py-1 rounded-full text-xs transition-colors cursor-pointer"
              style={{
                background: params.platform === p ? 'var(--ps-gradient-neon)' : 'var(--ps-bg-elevated)',
                color: params.platform === p ? 'var(--ps-on-selected)' : 'var(--ps-text-secondary)',
                border: params.platform === p ? '1px solid transparent' : '1px solid var(--ps-border)',
                fontWeight: params.platform === p ? 600 : 400,
              }}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
