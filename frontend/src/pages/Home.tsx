import { useCallback, useEffect, useMemo, useState } from "react";
import { OverviewNav } from "../components/OverviewNav";
import { useLocation, useNavigate } from "react-router-dom";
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
import { getCategoryLabel } from "../data/categories";
import { RiBookmarkLine } from "@remixicon/react";
import type { PaginatedSkills, Skill } from "../types/skill";

function matchesFavorite(skill: Skill, query: string) {
  return [skill.repo_full_name, skill.description, skill.author_name, skill.topics]
    .some(value => value?.toLowerCase().includes(query));
}

export function Home() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const { params, tab, setTab, updateParams, setPage } = useUrlParams();
  const { data: landingData } = useLandingData();
  const { hash, key: navigationKey } = useLocation();
  useEffect(() => {
    if (tab !== "overview" || !hash) return;
    const section = document.getElementById(hash.slice(1));
    const main = section?.closest("main");
    if (!main || !section) return;
    // Keep a direct jump aligned while the lazy sections above it acquire their height.
    const align = () => section.scrollIntoView({ behavior: "instant", block: "start" });
    align();
    const observer = new ResizeObserver(align);
    observer.observe(main);
    const release = () => observer.disconnect();
    const events = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    for (const event of events) window.addEventListener(event, release, { passive: true });
    return () => {
      release();
      for (const event of events) window.removeEventListener(event, release);
    };
  }, [tab, hash, navigationKey]);

  const stats = landingData?.stats ?? null;
  const categories = stats?.categories ?? [];
  const [view, setView] = useState<"card" | "table">("card");

  // Explore tab data
  const [data, setData] = useState<PaginatedSkills | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [exploreAttempt, setExploreAttempt] = useState(0);

  // Fetch explore data when params change & tab is explore
  useEffect(() => {
    if (tab !== "explore") return;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      setLoading(true);
      setError(false);
      fetchSkills(params)
        .then((result) => {
          if (!cancelled) {
            setData(result);
            if (result.page !== params.page) setPage(result.page);
          }
        })
        .catch(() => {
          if (!cancelled) setError(true);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    });
    return () => { cancelled = true; };
  }, [params, tab, setPage, exploreAttempt]);

  // Favorites tab data
  const { favorites } = useFavorites();
  const [savedSkills, setSavedSkills] = useState<Skill[]>([]);
  const [favLoading, setFavLoading] = useState(false);
  const [favError, setFavError] = useState(false);
  const [favoritesAttempt, setFavoritesAttempt] = useState(0);

  // Fetch favorites data when tab is favorites
  useEffect(() => {
    if (tab !== "favorites") return;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      if (favorites.length === 0) {
        setSavedSkills([]);
        setFavError(false);
        setFavLoading(false);
        return;
      }
      setFavLoading(true);
      setFavError(false);
      fetchSkillsByIds(favorites)
        .then((result) => {
          if (!cancelled) setSavedSkills(result);
        })
        .catch(() => {
          if (!cancelled) setFavError(true);
        })
        .finally(() => {
          if (!cancelled) setFavLoading(false);
        });
    });
    return () => { cancelled = true; };
  }, [favorites, tab, favoritesAttempt]);

  const favData = useMemo(() => {
    const query = (params.search ?? "").trim().toLowerCase();
    const filtered = savedSkills.filter(skill => matchesFavorite(skill, query));
    const key = params.sort_by;
    return filtered.sort((a, b) => {
      const left = a[key], right = b[key];
      if (left == null) return right == null ? a.id - b.id : 1;
      if (right == null) return -1;
      const order = typeof left === "number" && typeof right === "number"
        ? left - right : String(left).localeCompare(String(right));
      return (params.sort_order === "asc" ? order : -order) || a.id - b.id;
    });
  }, [savedSkills, params.search, params.sort_by, params.sort_order]);

  const searchFavorites = useCallback(async (query: string, limit = 6) =>
    savedSkills.filter(skill => matchesFavorite(skill, query.trim().toLowerCase())).slice(0, limit),
  [savedSkills]);

  const sizeLabels: Record<string, string> = {
    micro: t("filter.sizeMicro"),
    small: t("filter.sizeSmall"),
    medium: t("filter.sizeMedium"),
    large: t("filter.sizeLarge"),
  };
  const platformLabels: Record<string, string> = {
    python: "Python",
    node: "Node.js",
    go: "Go",
    docker: "Docker",
    claude: "Claude",
    mcp: "MCP",
  };
  const selectedFilters = [
    params.category ? { key: "category", label: getCategoryLabel(params.category, lang) } : null,
    params.platform ? { key: "platform", label: platformLabels[params.platform] ?? params.platform } : null,
    params.size_category ? { key: "size", label: sizeLabels[params.size_category] ?? params.size_category } : null,
    params.quality_tiers
      ? { key: "quality", label: `${t("filter.qualityGrade")}: ${params.quality_tiers.split(",").join(", ")}` }
      : null,
    params.min_stars
      ? { key: "stars", label: `${params.min_stars.toLocaleString()}+ ★` }
      : null,
  ].filter((item): item is { key: string; label: string } => item !== null);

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
        <title>{t("page.homeTitle")}</title>
        <meta name="description" content={t("page.homeDescription")} />
        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Agent Skills Hub" />
        <meta property="og:title" content={t("page.homeTitle")} />
        <meta property="og:description" content={t("page.homeDescription")} />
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
        <meta name="twitter:title" content={t("page.homeTitle")} />
        <meta name="twitter:description" content={t("page.homeDescription")} />
        <meta name="twitter:image" content="https://205055.xyz/og-image.png" />
        <meta name="twitter:image:alt" content="Agent Skills Hub - The AI Agent Skills Index" />
        {/* Canonical */}
        <link rel="canonical" href="https://205055.xyz/" />
      </Helmet>

      <SiteHeader showTabs tab={tab} onTabChange={setTab} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
        {tab !== "overview" && (
          <h1 className="sr-only">{tab === "explore" ? t("tab.explore") : t("tab.favorites")}</h1>
        )}
        {/* Overview Tab */}
        {tab === "overview" && (
          <div className="animate-fade-in-up">
            <div className="mb-3 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1">
                <div className="sm:hidden"><OverviewNav compact /></div>
                <div className="hidden sm:block"><OverviewNav /></div>
              </div>
              {landingData?.generated_at && (
                <p className="shrink-0 text-xs text-[var(--ps-text-secondary)]">
                  {lang === "zh" ? "数据快照：" : "Snapshot: "}
                  <time dateTime={landingData.generated_at}>
                    {new Date(landingData.generated_at).toLocaleString(lang === "zh" ? "zh-CN" : "en-US", { timeZoneName: "short" })}
                  </time>
                </p>
              )}
            </div>
            {/* Hero: headline + search + trending tags + key stats */}
            <HeroSection
              stats={landingData?.stats ?? stats}
              onSearch={(query) => {
                updateParams({ search: query.trim() });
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
              <div className="flex w-full min-w-0 items-center gap-2 sm:ml-auto sm:w-auto">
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
                {t("filter.title")} ({selectedFilters.length})
              <span aria-hidden="true" className="text-[var(--ps-text-muted)]">⌄</span></summary>
              <div className="pb-3"><FilterSidebar params={params} onUpdate={updateParams} categories={categories} /></div>
            </details>
            {selectedFilters.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 mb-4 text-sm text-[var(--ps-text-secondary)]" aria-live="polite">
                {selectedFilters.map((filter) => (
                  <span key={filter.key} className="px-3 py-1 rounded-full bg-[var(--ps-bg-elevated)]">{filter.label}</span>
                ))}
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
              <div className="flex-1 min-w-0" aria-busy={loading}>
                <h2 className="sr-only">{t("explore.skills")}</h2>
                {/* Error */}
                {error && (
                  <div role="alert" className="mb-6 p-4 rounded-xl border border-[var(--ps-neon-pink)]/35 bg-[var(--ps-bg-card)] text-[var(--ps-neon-pink)] text-sm">
                    <p>{t("explore.loadError")}</p>
                    <button
                      type="button"
                      className="ps-btn mt-3 text-[var(--ps-text-primary)]"
                      onClick={() => setExploreAttempt((attempt) => attempt + 1)}
                    >
                      {t("common.retry")}
                    </button>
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
                      <div className="flex flex-wrap justify-center items-stretch gap-4 stagger-children">
                        {data.items.map((skill) => (
                          <div key={skill.id} className="w-full min-[680px]:w-[calc(50%_-_0.5rem)] xl:w-[calc(33.333%_-_0.667rem)]">
                            <SkillCard skill={skill} sortBy={params.sort_by} onSelect={handleOpenRepo} onShowDetail={handleShowDetail} />
                          </div>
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
                    {(params.search || selectedFilters.length > 0) && (
                      <button
                        type="button"
                        className="ps-btn mt-4"
                        onClick={() => updateParams({
                          search: undefined,
                          category: undefined,
                          platform: undefined,
                          size_category: undefined,
                          quality_tiers: undefined,
                          min_stars: undefined,
                        })}
                      >
                        {lang === "zh" ? "清除搜索与筛选" : "Clear search and filters"}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* Favorites Tab */}
        {tab === "favorites" && (
          <>
            {favorites.length > 0 && (
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-4">
                <div className="w-full sm:flex-1 sm:max-w-xl">
                  <SearchBar
                    searchSuggestions={searchFavorites}
                    value={params.search || ""}
                    onChange={(search) => updateParams({ search })}
                  />
                </div>
                <div className="flex w-full min-w-0 items-center gap-2 sm:ml-auto sm:w-auto">
                  <SortControls
                    sortBy={params.sort_by}
                    sortOrder={params.sort_order}
                    onSortByChange={(sort_by) => updateParams({ sort_by })}
                    onSortOrderChange={(sort_order) => updateParams({ sort_order })}
                  />
                  <ViewToggle view={view} onChange={setView} />
                </div>
              </div>
            )}

            <div className="flex-1 min-w-0" aria-busy={favLoading}>
              <h2 className="sr-only">{t("tab.favorites")}</h2>
              {favError && (
                <div role="alert" className="mb-6 p-4 rounded-xl border border-[var(--ps-neon-pink)]/35 bg-[var(--ps-bg-card)] text-[var(--ps-neon-pink)] text-sm">
                  <p>{t("favorites.loadError")}</p>
                  <button
                    type="button"
                    className="ps-btn mt-3 text-[var(--ps-text-primary)]"
                    onClick={() => setFavoritesAttempt((attempt) => attempt + 1)}
                  >
                    {t("common.retry")}
                  </button>
                </div>
              )}
              {favLoading && <SkeletonCards count={3} />}

              {!favLoading && !favError && favData.length > 0 && (
                <>
                  <div className="text-sm text-[var(--ps-text-muted)] mb-3 flex items-center gap-2">
                    <span>
                      {lang === "zh"
                        ? `显示 ${favData.length} / ${favorites.length} 已收藏 ${t("explore.skills")}`
                        : `${favData.length} of ${favorites.length} saved projects`}
                    </span>
                  </div>
                  {view === "card" ? (
                    <div className="flex flex-wrap justify-center items-stretch gap-4 stagger-children">
                      {favData.map((skill) => (
                        <div key={skill.id} className="w-full min-[680px]:w-[calc(50%_-_0.5rem)] xl:w-[calc(33.333%_-_0.667rem)]">
                          <SkillCard skill={skill} sortBy={params.sort_by} onSelect={handleOpenRepo} onShowDetail={handleShowDetail} />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <SkillTable skills={favData} onSelect={handleOpenRepo} onShowDetail={handleShowDetail} />
                  )}
                </>
              )}

              {!favLoading && !favError && favorites.length > 0 && favData.length === 0 && (
                <div className="text-center py-12" role="status">
                  <p>{params.search ? t("explore.noResults") : t("favorites.unavailable")}</p>
                  {params.search && <button className="ps-btn mt-3" onClick={() => updateParams({ search: "" })}>{t("search.clear")}</button>}
                </div>
              )}
              {!favLoading && favorites.length === 0 && (
                <div className="text-center py-20 px-4 bg-[var(--ps-bg-card)] rounded-xl border border-[var(--ps-border)] shadow-sm">
                  <div className="w-16 h-16 rounded-full bg-[var(--hover-surface)] text-[var(--ps-neon-cyan)] flex items-center justify-center mx-auto mb-4">
                    <RiBookmarkLine className="w-8 h-8" />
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
