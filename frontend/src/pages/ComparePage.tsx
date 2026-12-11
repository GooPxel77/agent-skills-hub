import { formatTokenEstimate } from "../utils/time";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { fetchSkillsByIds } from "../api/client";
import { useI18n } from "../i18n/I18nContext";
import { QualityRadar } from "../components/QualityRadar";
import { ScoreBadge } from "../components/ScoreBadge";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { useCompare } from "../hooks/useCompare";
import { getCategoryLabel } from "../data/categories";
import type { Skill } from "../types/skill";

export function ComparePage() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { clearCompare } = useCompare();
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);

  const [failed, setFailed] = useState(false);
  const [missing, setMissing] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const idsKey = searchParams.get("ids") || "";

  useEffect(() => {
    const ids = [...new Set(idsKey.split(",").map(Number).filter(id => Number.isSafeInteger(id) && id > 0))].slice(0,4);
    let cancelled = false;
    // Async request callback owns state updates; a completed old request cannot win.
    Promise.resolve().then(async () => {
      if (cancelled) return;
      setFailed(false);
      setMissing(false);
      if (ids.length < 2) { setSkills([]); setLoading(false); return; }
      setLoading(true);
      try {
        const data = await fetchSkillsByIds(ids);
        if (!cancelled) {
          setSkills(data);
          setMissing(data.length < ids.length);
        }
      } catch {
        if (!cancelled) { setSkills([]); setFailed(true); }
      } finally { if (!cancelled) setLoading(false); }
    });
    return () => { cancelled = true; };
  }, [idsKey, attempt]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <SiteHeader breadcrumb={[{ label: t("compare.title") }]} />
        <main className="flex-1 flex items-center justify-center py-32" role="status" aria-label={t("detail.loading")}>
          <div className="w-8 h-8 border-2 border-[var(--ps-neon-cyan)] border-t-transparent rounded-full animate-spin" />
        </main>
        <SiteFooter />
      </div>
    );
  }

  if (skills.length < 2) {
    return (
      <div className="min-h-screen flex flex-col">
        <SiteHeader breadcrumb={[{ label: t("compare.title") }]} />
        <main className="flex-1 text-center py-28 px-4">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ps-text-primary)] mb-4">
            {t("compare.title")}
          </h1>
          <p className="text-sm sm:text-base text-[var(--ps-text-secondary)] mb-5">{failed
            ? (lang === "zh" ? "无法加载对比数据，请重试。" : "Could not load the comparison. Try again.")
            : missing ? (lang === "zh" ? "部分项目已下架，请重新选择。" : "Some projects are no longer listed. Choose another project.")
            : t("compare.needMore")}</p>
          {failed && <button className="ps-btn mr-2" onClick={() => setAttempt(n => n + 1)}>{t("common.retry")}</button>}
          <Link to="/?tab=explore" className="ps-btn ps-btn-primary text-sm">
            {t("compare.backToExplore")}
          </Link>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const rows = [
    { key: "score", label: t("compare.score"), render: (s: Skill) => s.score?.toFixed(1) || "-" },
    { key: "stars", label: t("detail.stars"), render: (s: Skill) => s.stars.toLocaleString() },
    { key: "forks", label: t("detail.forks"), render: (s: Skill) => s.forks.toLocaleString() },
    { key: "issues", label: t("detail.issues"), render: (s: Skill) => s.open_issues.toLocaleString() },
    { key: "commits", label: t("detail.commits"), render: (s: Skill) => s.total_commits.toLocaleString() },
    { key: "followers", label: t("detail.followers"), render: (s: Skill) => s.author_followers.toLocaleString() },
    { key: "category", label: t("table.category"), render: (s: Skill) => getCategoryLabel(s.category, lang) },
    { key: "language", label: t("compare.language"), render: (s: Skill) => s.language || "-" },
    { key: "tokens", label: t("detail.tokens"), render: (s: Skill) => formatTokenEstimate(s.estimated_tokens) },
    { key: "quality", label: t("detail.qualityAnalysis"), render: (s: Skill) => ((s.quality_score || 0)).toFixed(0) },
    { key: "completeness", label: t("detail.completeness"), render: (s: Skill) => ((s.quality_completeness || 0) * 100).toFixed(0) + "%" },
    { key: "clarity", label: t("detail.clarity"), render: (s: Skill) => ((s.quality_clarity || 0) * 100).toFixed(0) + "%" },
    { key: "agent", label: t("detail.agentReadiness"), render: (s: Skill) => ((s.quality_agent_readiness || 0) * 100).toFixed(0) + "%" },
  ];

  // Find best value per row
  function getBestIdx(key: string): number {
    const numKeys = ["score", "stars", "forks", "commits", "followers", "quality", "completeness", "clarity", "agent"];
    if (!numKeys.includes(key)) return -1;
    const vals = skills.map((s) => {
      switch (key) {
        case "score": return s.score || 0;
        case "stars": return s.stars;
        case "forks": return s.forks;
        case "commits": return s.total_commits;
        case "followers": return s.author_followers;
        case "quality": return s.quality_score || 0;
        case "completeness": return s.quality_completeness || 0;
        case "clarity": return s.quality_clarity || 0;
        case "agent": return s.quality_agent_readiness || 0;
        default: return 0;
      }
    });
    const bestVal = Math.max(...vals);
    if (bestVal <= 0) return -1;
    const winners = vals.filter((v) => v === bestVal);
    if (winners.length !== 1) return -1;
    return vals.indexOf(bestVal);
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Helmet>
        <title>{`${t("page.compareTitlePrefix")}: ${skills.map((s) => s.repo_name).join(" vs ")} - Agent Skills Hub`}</title>
        <meta name="description" content={t("page.compareDescription")} />
        <link rel="canonical" href="https://205055.xyz/compare" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Agent Skills Hub" />
        <meta property="og:title" content={`${t("page.compareTitlePrefix")}: ${skills.map((s) => s.repo_name).join(" vs ")} | Agent Skills Hub`} />
        <meta property="og:description" content={t("page.compareDescription")} />
        <meta property="og:url" content="https://205055.xyz/compare" />
        <meta property="og:image" content="https://205055.xyz/og-image.png" />
        <meta property="og:image:secure_url" content="https://205055.xyz/og-image.png" />
        <meta property="og:image:type" content="image/png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="Compare Agent Skills - Agent Skills Hub" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@postsoma-2050" />
        <meta name="twitter:title" content={`Compare: ${skills.map((s) => s.repo_name).join(" vs ")} | Agent Skills Hub`} />
        <meta name="twitter:description" content={t("page.compareDescription")} />
        <meta name="twitter:image" content="https://205055.xyz/og-image.png" />
        <meta name="twitter:image:alt" content="Compare Agent Skills - Agent Skills Hub" />
      </Helmet>

      <SiteHeader breadcrumb={[{ label: t("compare.title") }]} />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ps-text-primary)] mb-5">
          {t("compare.title")}
        </h1>
        {/* Radar Charts */}
        <div className="bg-[var(--ps-bg-card)] rounded-[var(--ps-radius-card)] border border-[var(--ps-border)] p-5 mb-6">
          <h2 className="text-xs font-medium text-[var(--ps-text-muted)] uppercase tracking-wide mb-4">
            {t("detail.qualityAnalysis")}
          </h2>
          <div className={`grid gap-6 grid-cols-1 sm:grid-cols-2 ${skills.length === 3 ? "lg:grid-cols-3" : skills.length === 4 ? "lg:grid-cols-4" : ""}`}>
            {skills.map((s) => (
              <div key={s.id} className="text-center">
                <div className="flex justify-center mb-2">
                  <QualityRadar
                    completeness={s.quality_completeness}
                    clarity={s.quality_clarity}
                    specificity={s.quality_specificity}
                    examples={s.quality_examples}
                    structure={s.readme_structure_score}
                    agentReadiness={s.quality_agent_readiness}
                    size="sm"
                  />
                </div>
                <div className="flex items-center justify-center gap-2">
                  <ScoreBadge score={s.score} size="sm" />
                  <Link to={`/skill/${s.repo_full_name}`} className="text-sm font-medium text-[var(--ps-text-primary)] hover:text-[var(--ps-neon-cyan)] truncate max-w-36">
                    {s.repo_name}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {missing && (
          <p role="status" className="mb-3 text-sm text-[var(--ps-text-secondary)]">
            {t("compare.partialUnavailable")}
          </p>
        )}

        <h2 className="sr-only">{t("compare.metric")}</h2>
        {/* Compact-width comparison cards */}
        <div className="md:hidden space-y-4 mb-6">
          {skills.map((skill, skillIndex) => (
            <section
              key={skill.id}
              aria-labelledby={`compare-mobile-${skill.id}`}
              className="bg-[var(--ps-bg-card)] rounded-[var(--ps-radius-card)] border border-[var(--ps-border)] p-4"
            >
              <div className="flex items-center gap-2.5 pb-3 mb-2 border-b border-[var(--ps-border)]">
                <img
                  src={skill.author_avatar_url}
                  alt=""
                  className="w-7 h-7 rounded-full border border-[var(--ps-border)]"
                />
                <h2 id={`compare-mobile-${skill.id}`} className="min-w-0 flex-1">
                  <Link
                    to={`/skill/${skill.repo_full_name}`}
                    className="block truncate text-base font-semibold text-[var(--ps-text-primary)] hover:text-[var(--ps-neon-cyan)]"
                  >
                    {skill.repo_name}
                  </Link>
                </h2>
              </div>
              <dl className="divide-y divide-[var(--ps-border)]">
                {rows.map((row) => {
                  const bestIdx = getBestIdx(row.key);
                  const isBest = skillIndex === bestIdx;
                  return (
                    <div key={row.key} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5">
                      <dt className="text-xs text-[var(--ps-text-secondary)]">{row.label}</dt>
                      <dd className={`text-right text-sm tabular-nums ${isBest ? "font-semibold text-[var(--ps-neon-green)]" : "text-[var(--ps-text-primary)]"}`}>
                        {row.render(skill)}
                        {isBest && (
                          <span className="ml-1.5 rounded-full bg-[var(--hover-surface)] px-2 py-0.5 text-[11px] font-semibold">
                            {t("compare.best")}
                          </span>
                        )}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </section>
          ))}
        </div>

        {/* Regular-width comparison table */}
        <div
          className="hidden md:block bg-[var(--ps-bg-card)] rounded-[var(--ps-radius-card)] border border-[var(--ps-border)] overflow-x-auto mb-6"
          role="region"
          tabIndex={0}
          aria-label={t("compare.title")}
        >
          <table className="w-full min-w-[680px] text-sm">
            <thead>
              <tr className="bg-[var(--ps-bg-elevated)] border-b border-[var(--ps-border)]">
                <th className="text-left px-4 py-3 text-xs font-medium text-[var(--ps-text-muted)] uppercase tracking-wide w-36 sticky left-0 bg-[var(--ps-bg-surface)]">
                  {t("compare.metric")}
                </th>
                {skills.map((s) => (
                  <th key={s.id} className="text-center px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <img src={s.author_avatar_url} alt="" className="w-5 h-5 rounded-full border border-[var(--ps-border)]" />
                      <a
                        href={s.repo_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-[var(--ps-text-primary)] hover:text-[var(--ps-neon-cyan)] truncate max-w-28"
                      >
                        {s.repo_name}
                      </a>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const bestIdx = getBestIdx(row.key);
                return (
                  <tr key={row.key} className="border-b border-[var(--ps-border)] last:border-0 hover:bg-[var(--hover-surface)] transition-colors">
                    <td className="px-4 py-2.5 text-xs text-[var(--ps-text-secondary)] font-medium sticky left-0 bg-[var(--ps-bg-surface)]">{row.label}</td>
                    {skills.map((s, i) => (
                      <td
                        key={s.id}
                        className={`text-center px-4 py-2.5 text-sm tabular-nums ${
                          i === bestIdx ? "text-[var(--ps-neon-green)] font-bold" : "text-[var(--ps-text-primary)]"
                        }`}
                      >
                        {row.render(s)}
                        {i === bestIdx && bestIdx >= 0 && (
                          <span className="ml-1.5 text-[var(--ps-neon-green)] text-[11px]">{t("compare.best")}</span>
                        )}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Clear compare */}
        <div className="text-center">
          <button
            type="button"
            onClick={() => { clearCompare(); navigate("/?tab=explore"); }}
            className="ps-btn text-sm text-[var(--ps-text-secondary)] hover:text-[var(--ps-text-primary)]"
          >
            {t("compare.clearAndBack")}
          </button>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
