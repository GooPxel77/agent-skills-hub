import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { fetchSkills, fetchSkillsByIds } from "../api/client";
import { HeroSection } from "../components/HeroSection";
import { LazySection } from "../components/LazySection";
import { Pagination } from "../components/Pagination";
import { SearchBar } from "../components/SearchBar";
import { SkeletonCards } from "../components/SkeletonCards";
import { SkillCard } from "../components/SkillCard";
import { SkillDetailPanel } from "../components/SkillDetailPanel";
import { SkillTable } from "../components/SkillTable";
import { ScenarioWorkflows } from "../components/ScenarioWorkflows";
import { SkillWorkflows } from "../components/SkillWorkflows";
import { PlatformRecommendations } from "../components/PlatformRecommendations";
import { SortControls } from "../components/SortControls";
import { ViewToggle } from "../components/ViewToggle";
import { SubmitSkill } from "../components/SubmitSkill";
import { NewThisWeek } from "../components/NewThisWeek";
import { PicksSection } from "../components/PicksSection";
import { FilterSidebar } from "../components/FilterSidebar";
import { SiteHeader } from "../components/SiteHeader";
import { ScrollToTop } from "../components/ScrollToTop";
import { SiteFooter } from "../components/SiteFooter";
import { useI18n } from "../i18n/I18nContext";
import { useUrlParams } from "../hooks/useUrlParams";
import { useLandingData } from "../hooks/useLandingData";
import { useFavorites } from "../hooks/useFavorites";
import type { PaginatedSkills, Skill } from "../types/skill";

export function Home() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const { params, tab, setTab, updateParams, setPage } = useUrlParams();
  const { data: landingData } = useLandingData();
  const stats = landingData?.stats ?? null;
  const categories = stats?.categories ?? [];
  const [view, setView] = useState<"card" | "table">("card");

  // Explore tab data
  const [data, setData] = useState<PaginatedSkills | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch explore data when params change & tab is explore
  useEffect(() => {
    if (tab !== "explore") return;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      setLoading(true);
      setError(null);
      fetchSkills(params)
        .then((result) => {
          if (!cancelled) {
            setData(result);
            if (result.page !== params.page) setPage(result.page);
          }
        })
        .catch((err: unknown) => {
          if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load skills");
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    });
    return () => { cancelled = true; };
  }, [params, tab, setPage]);

  // Favorites tab data
  const { favorites } = useFavorites();
  const [favData, setFavData] = useState<Skill[]>([]);
  const [favLoading, setFavLoading] = useState(false);
  const [favError, setFavError] = useState<string | null>(null);

  // Fetch favorites data when tab is favorites
  useEffect(() => {
    if (tab !== "favorites") return;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      if (favorites.length === 0) {
        setFavData([]);
        setFavError(null);
        setFavLoading(false);
        return;
      }
      setFavLoading(true);
      setFavError(null);
      fetchSkillsByIds(favorites)
        .then((result) => {
          if (!cancelled) {
            // Client-side sorting and search
            let sorted = [...result];
            if (params.search) {
              const q = params.search.toLowerCase();
              sorted = sorted.filter(s =>
                s.repo_name.toLowerCase().includes(q) ||
                (s.description || "").toLowerCase().includes(q) ||
                s.author_name.toLowerCase().includes(q)
              );
            }
            if (params.sort_by === "stars") {
              sorted.sort((a, b) => params.sort_order === "asc" ? a.stars - b.stars : b.stars - a.stars);
            } else if (params.sort_by === "score") {
              sorted.sort((a, b) => params.sort_order === "asc" ? a.score - b.score : b.score - a.score);
            } else if (params.sort_by === "last_commit_at") {
              sorted.sort((a, b) => {
                const timeA = a.last_commit_at ? new Date(a.last_commit_at).getTime() : 0;
                const timeB = b.last_commit_at ? new Date(b.last_commit_at).getTime() : 0;
                return params.sort_order === "asc" ? timeA - timeB : timeB - timeA;
              });
            }
            setFavData(sorted);
          }
        })
        .catch((err) => {
          if (!cancelled) setFavError(err instanceof Error ? err.message : "Failed to load favorites");
        })
        .finally(() => {
          if (!cancelled) setFavLoading(false);
        });
    });
    return () => { cancelled = true; };
  }, [favorites, tab, params.search, params.sort_by, params.sort_order]);

  // Skill detail panel (for overview sections)
  const [detailSkill, setDetailSkill] = useState<Skill | null>(null);

  const handleOpenRepo = useCallback((skill: Skill) => {
    window.open(skill.repo_url, "_blank", "noopener");
  }, []);

  const handleShowDetail = useCallback((skill: Skill) => {
    // Navigate using slug (owner/repo) for SEO-friendly URLs
    navigate(`/skill/${skill.repo_full_name}`);
  }, [navigate]);

  const handleNavigateSkill = useCallback(async (skillId: number) => {
    navigate(`/skill/${skillId}`);
  }, [navigate]);

  return (
    <div className="min-h-screen">
      <Helmet>
        <title>Agent Skills Hub - Discover Agent Skills, Tools &amp; MCP Servers</title>
        <meta name="description" content="Discover, compare and explore 10,000+ open-source Agent Skills, AI tools, MCP servers and Claude skills. Find the best skills for your AI agent workflow." />
        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Agent Skills Hub" />
        <meta property="og:title" content="Agent Skills Hub - The AI Agent Skills Index" />
        <meta property="og:description" content="Automated discovery, scoring, and compatibility for MCP servers, Claude skills &amp; agent tools." />
        <meta property="og:url" content="https://205055.xyz/" />
        <meta property="og:image" content="https://205055.xyz/og-image.png" />
        <meta property="og:image:secure_url" content="https://205055.xyz/og-image.png" />
        <meta property="og:image:type" content="image/png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="Agent Skills Hub - The AI Agent Skills Index" />
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@postsoma-2050" />
        <meta name="twitter:title" content="Agent Skills Hub - The AI Agent Skills Index" />
        <meta name="twitter:description" content="Automated discovery, scoring, and compatibility for MCP servers, Claude skills &amp; agent tools." />
        <meta name="twitter:image" content="https://205055.xyz/og-image.png" />
        <meta name="twitter:image:alt" content="Agent Skills Hub - The AI Agent Skills Index" />
        {/* Canonical */}
        <link rel="canonical" href="https://205055.xyz/" />
      </Helmet>

      <SiteHeader showTabs tab={tab} onTabChange={setTab} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
        {/* Overview Tab */}
        {tab === "overview" && (
          <div className="animate-fade-in-up">
            {/* Hero: headline + search + trending tags + key stats */}
            {landingData?.generated_at && <p className="mb-2 text-xs text-[var(--ps-text-secondary)]">{lang === "zh" ? "数据快照发布时间：" : "Snapshot published: "}<time dateTime={landingData.generated_at}>{new Date(landingData.generated_at).toLocaleString(lang === "zh" ? "zh-CN" : "en-US", { timeZoneName: "short" })}</time></p>}
            <HeroSection
              stats={landingData?.stats ?? stats}
              onSearch={(query) => {
                updateParams({ search: query });
                setTab("explore");
              }}
            />
            <div id="new-this-week" className="scroll-mt-44 mt-6">
              <LazySection>
                <NewThisWeek />
              </LazySection>
            </div>
            <div id="picks" className="scroll-mt-44 mt-6">
              <LazySection>
                <PicksSection />
              </LazySection>
            </div>
            <div id="categories" className="scroll-mt-44">
              <LazySection>
                <SkillWorkflows />
              </LazySection>
            </div>
            <div id="scenarios" className="scroll-mt-44">
              <LazySection>
                <ScenarioWorkflows />
              </LazySection>
            </div>
            <div id="discover" className="scroll-mt-44">
              <LazySection>
                <PlatformRecommendations />
              </LazySection>
            </div>
            <div id="add-skill" className="scroll-mt-44 mt-6">
              <LazySection minHeight="100px">
                <SubmitSkill />
              </LazySection>
            </div>
            
            <div className="mt-16 mb-8 max-w-3xl mx-auto text-center border-t border-[var(--ps-border)] pt-12">
              <h2 className="text-2xl font-bold text-[var(--ps-text-primary)] mb-4">
                {lang === "zh" ? "关于 Agent Skills Hub" : "About Agent Skills Hub"}
              </h2>
              <div className="text-[var(--ps-text-secondary)] space-y-4 text-base">
                <p>
                  {lang === "zh"
                    ? "Agent Skills Hub 是一个自动化索引平台，持续扫描 GitHub 以发现、分类并评分 AI 技能、MCP 服务端、Agent 工具与自动化脚本。目前索引覆盖 10,000+ 开源仓库并定期刷新。"
                    : "Agent Skills Hub is an automated indexing platform that continuously crawls GitHub to discover, classify, and score AI skills, MCP servers, agent tools, and automation scripts. The index currently covers 10,000+ repositories and is refreshed periodically."}
                </p>
                <p>
                  {lang === "zh" ? "由 " : "Built and maintained by "}
                  <a
                    href="https://github.com/postsoma-2050"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--ps-neon-cyan)] hover:underline"
                  >
                    postsoma-2050
                  </a>
                  {lang === "zh" ? " 维护。欢迎提交任意公开 GitHub 仓库加入索引。" : ". Submit any public GitHub repository to add it to the index."}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Explore Tab */}
        {tab === "explore" && (
          <>
            {/* Top Controls */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-4">
              <div className="w-full sm:flex-1 sm:max-w-xl">
                <SearchBar
                  value={params.search || ""}
                  onChange={(search) => updateParams({ search })}
                />
              </div>
              <div className="flex items-center gap-2 sm:ml-auto">
                <SortControls
                  sortBy={params.sort_by}
                  sortOrder={params.sort_order}
                  onSortByChange={(sort_by) => updateParams({ sort_by })}
                  onSortOrderChange={(sort_order) => updateParams({ sort_order })}
                />
                <ViewToggle view={view} onChange={setView} />
              </div>
            </div>

            <details className="lg:hidden mb-3 rounded-lg border border-[var(--ps-border)] bg-[var(--ps-bg-card)] px-3">
              <summary className="min-h-11 flex items-center justify-between cursor-pointer text-sm font-medium text-[var(--ps-text-primary)]">
                {lang === "zh" ? "筛选条件" : "Filters"} ({[params.category, params.platform, params.size_category, params.quality_tiers, params.min_stars].filter(Boolean).length})
              <span aria-hidden="true" className="text-[var(--ps-text-muted)]">⌄</span></summary>
              <div className="pb-3"><FilterSidebar params={params} onUpdate={updateParams} categories={categories} /></div>
            </details>
            {[params.category, params.platform, params.size_category, params.quality_tiers, params.min_stars].some(Boolean) && (
              <div className="flex flex-wrap items-center gap-2 mb-4 text-sm text-[var(--ps-text-secondary)]" aria-live="polite">
                {[params.category, params.platform, params.size_category, params.quality_tiers, params.min_stars ? `${params.min_stars}+ ★` : undefined].filter(Boolean).map(value => <span key={String(value)} className="px-3 py-1 rounded-full bg-[var(--ps-bg-elevated)]">{value}</span>)}
                <button type="button" className="ps-btn" onClick={() => updateParams({category:undefined,platform:undefined,size_category:undefined,quality_tiers:undefined,min_stars:undefined})}>{lang === "zh" ? "清除全部" : "Clear all"}</button>
              </div>
            )}

            {/* Desktop: Sidebar + Content */}
            <div className="flex gap-5">
              {/* Sidebar — desktop only */}
              <div className="hidden lg:block">
                <FilterSidebar
                  params={params}
                  onUpdate={updateParams}
                  categories={categories}
                />
              </div>

              {/* Main content */}
              <div className="flex-1 min-w-0">
                {/* Error */}
                {error && (
                  <div role="alert" className="mb-6 p-4 rounded-xl border border-[var(--ps-neon-pink)]/35 bg-[var(--ps-bg-card)] text-[var(--ps-neon-pink)] text-sm">
                    {error}
                  </div>
                )}

                {/* Loading Skeleton */}
                {loading && <SkeletonCards count={6} />}

                {/* Results */}
                {!loading && data && data.items.length > 0 && (
                  <>
                    <div className="text-sm text-[var(--ps-text-muted)] mb-3">
                      {t("explore.showing")} {(data.page - 1) * data.page_size + 1}-
                      {Math.min(data.page * data.page_size, data.total)} {t("explore.of")}{" "}
                      {data.total.toLocaleString()} {t("explore.skills")}
                    </div>
                    {view === "card" ? (
                      <div className="grid grid-cols-1 min-[680px]:grid-cols-2 xl:grid-cols-3 gap-4 stagger-children">
                        {data.items.map((skill) => (
                          <SkillCard key={skill.id} skill={skill} onSelect={handleOpenRepo} onShowDetail={handleShowDetail} />
                        ))}
                      </div>
                    ) : (
                      <SkillTable skills={data.items} onSelect={handleOpenRepo} onShowDetail={handleShowDetail} />
                    )}
                    <Pagination
                      page={data.page}
                      totalPages={data.total_pages}
                      onPageChange={setPage}
                    />
                  </>
                )}

                {/* Empty State */}
                {!loading && data && data.items.length === 0 && (
                  <div className="text-center py-16">
                    <svg className="w-10 h-10 text-[var(--ps-text-muted)] mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" /></svg>
                    <h3 className="text-lg font-medium text-[var(--ps-text-primary)]">{t("explore.noResults")}</h3>
                    <p className="text-sm text-[var(--ps-text-secondary)] mt-1">
                      {t("explore.noResultsHint")}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* Favorites Tab */}
        {tab === "favorites" && (
          <>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-4">
              <div className="w-full sm:flex-1 sm:max-w-xl">
                <SearchBar
                  value={params.search || ""}
                  onChange={(search) => updateParams({ search })}
                />
              </div>
              <div className="flex items-center gap-2 sm:ml-auto">
                <SortControls
                  sortBy={params.sort_by}
                  sortOrder={params.sort_order}
                  onSortByChange={(sort_by) => updateParams({ sort_by })}
                  onSortOrderChange={(sort_order) => updateParams({ sort_order })}
                />
                <ViewToggle view={view} onChange={setView} />
              </div>
            </div>

            <div className="flex-1 min-w-0">
              {favError && (
                <div role="alert" className="mb-6 p-4 rounded-xl border border-[var(--ps-neon-pink)]/35 bg-[var(--ps-bg-card)] text-[var(--ps-neon-pink)] text-sm">
                  {favError}
                </div>
              )}
              {favLoading && <SkeletonCards count={3} />}

              {!favLoading && favData.length > 0 && (
                <>
                  <div className="text-sm text-[var(--ps-text-muted)] mb-3 flex items-center gap-2">
                    <span>
                      {lang === "zh"
                        ? `已收藏 ${favData.length} ${t("explore.skills")}`
                        : `${favData.length} ${t("explore.skills")} in Favorites`}
                    </span>
                  </div>
                  {view === "card" ? (
                    <div className="grid grid-cols-1 min-[680px]:grid-cols-2 xl:grid-cols-3 gap-4 stagger-children">
                      {favData.map((skill) => (
                        <SkillCard key={skill.id} skill={skill} onSelect={handleOpenRepo} onShowDetail={handleShowDetail} />
                      ))}
                    </div>
                  ) : (
                    <SkillTable skills={favData} onSelect={handleOpenRepo} onShowDetail={handleShowDetail} />
                  )}
                </>
              )}

              {!favLoading && favorites.length === 0 && (
                <div className="text-center py-20 px-4 bg-[var(--ps-bg-card)] rounded-xl border border-[var(--ps-border)] shadow-sm">
                  <div className="w-16 h-16 rounded-full bg-[var(--hover-surface)] text-[var(--ps-neon-cyan)] flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" /></svg>
                  </div>
                  <h3 className="text-xl font-medium text-[var(--ps-text-primary)] mb-2">{t("favorites.emptyTitle")}</h3>
                  <p className="text-[var(--ps-text-secondary)] mb-6 max-w-sm mx-auto">
                    {t("favorites.emptyDesc")}
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab("explore")}
                    className="ps-btn ps-btn-primary"
                  >
                    {t("compare.backToExplore")}
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* Skill Detail Panel (for panel-based viewing, kept for backward compat) */}
      {detailSkill && (
        <SkillDetailPanel
          skill={detailSkill}
          onClose={() => setDetailSkill(null)}
          onNavigateSkill={handleNavigateSkill}
        />
      )}

      <ScrollToTop />
      <SiteFooter />
    </div>
  );
}
