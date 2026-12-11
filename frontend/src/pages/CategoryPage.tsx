import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, useSearchParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { fetchSkills } from "../api/client";
import { SkillCard } from "../components/SkillCard";
import { SkeletonCards } from "../components/SkeletonCards";
import { Pagination } from "../components/Pagination";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { useI18n } from "../i18n/I18nContext";
import { getCategoryLabel } from "../data/categories";
import type { PaginatedSkills, Skill } from "../types/skill";

const ALL_CATEGORIES = [
  "mcp-server",
  "claude-skill",
  "agent-tool",
  "ai-skill",
  "codex-skill",
  "llm-plugin",
  "prompt-library",
  "ai-coding-assistant",
  "youmind-plugin",
  "education",
  "uncategorized",
];

export function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [data, setData] = useState<PaginatedSkills | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const [retryCount, setRetryCount] = useState(0);
  const rawPage = Number(searchParams.get("page"));
  const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const setPage = useCallback((nextPage: number, replace = false) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (nextPage <= 1) next.delete("page");
      else next.set("page", String(nextPage));
      return next;
    }, { replace });
  }, [setSearchParams]);

  const catLabel = getCategoryLabel(slug || "", lang);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    window.scrollTo(0, 0);
    Promise.resolve().then(async () => {
      if (cancelled) return;
      setLoading(true);
      setError(false);
      try {
        const res = await fetchSkills({
          category: slug,
          sort_by: "stars",
          sort_order: "desc",
          page,
          page_size: 30,
        });
        if (!cancelled) {
          const validPage = Math.min(page, Math.max(1, res.total_pages));
          if (validPage !== page) setPage(validPage, true);
          setData(res);
        }
      } catch {
        if (!cancelled) {
          setData(null);
          setError(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, [slug, page, retryCount, setPage]);

  const handleShowDetail = useCallback(
    (skill: Skill) => {
      navigate(`/skill/${skill.repo_full_name}`);
    },
    [navigate],
  );

  const title = lang === "zh"
    ? `精选 ${catLabel} - 开源 Agent 技能 | Agent Skills Hub`
    : `Best ${catLabel} - Open Source Agent Skills | Agent Skills Hub`;
  const description = lang === "zh"
    ? `浏览按 GitHub 星标、文档质量与兼容性排序的 ${catLabel} 开源项目。`
    : `Discover top open-source projects in ${catLabel}. Browse by stars, documentation quality, and compatibility on Agent Skills Hub.`;

  return (
    <div className="min-h-screen flex flex-col">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={`https://205055.xyz/category/${slug}`} />
        {/* Open Graph */}
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`https://205055.xyz/category/${slug}`} />
        <meta property="og:site_name" content="Agent Skills Hub" />
        <meta property="og:image" content="https://205055.xyz/og-image.png" />
        <meta property="og:image:secure_url" content="https://205055.xyz/og-image.png" />
        <meta property="og:image:type" content="image/png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={title} />
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@postsoma-2050" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content="https://205055.xyz/og-image.png" />
        <meta name="twitter:image:alt" content={title} />
      </Helmet>

      <SiteHeader breadcrumb={[{ label: catLabel }]} />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--ps-text-primary)] mb-2">
          {lang === "zh" ? `精选 ${catLabel}` : `Best in ${catLabel}`}
        </h1>
        <p className="text-sm sm:text-base text-[var(--ps-text-secondary)] mb-6">
          {data?.total
            ? lang === "zh"
              ? `共收录 ${data.total.toLocaleString()} 个开源 ${catLabel} 工具，按 GitHub 星标排序`
              : `${data.total.toLocaleString()} open-source projects in ${catLabel}, ranked by GitHub stars`
            : lang === "zh"
              ? `正在加载 ${catLabel} 工具...`
              : `Loading projects in ${catLabel}...`}
        </p>

        {/* Other category links */}
        <div className="flex flex-wrap gap-2 mb-8">
          {ALL_CATEGORIES.filter((c) => c !== slug).map((c) => (
            <Link
              key={c}
              to={`/category/${c}`}
              className="min-h-11 inline-flex items-center px-3.5 py-1.5 text-sm rounded-full border border-[var(--ps-border)] bg-[var(--ps-bg-elevated)] text-[var(--ps-text-secondary)] hover:border-[var(--ps-border-glow)] hover:text-[var(--ps-neon-cyan)] transition-colors"
            >
              {getCategoryLabel(c, lang)}
            </Link>
          ))}
        </div>

        {/* Skills grid */}
        <h2 className="sr-only">{lang === "zh" ? "分类项目" : "Category projects"}</h2>
        {loading ? (
          <SkeletonCards count={12} />
        ) : error ? (
          <div role="alert" className="p-6 rounded-xl border border-[var(--ps-border)] bg-[var(--ps-bg-card)] text-center space-y-3">
            <p className="text-sm text-[var(--ps-neon-pink)]">{t("explore.loadError")}</p>
            <button type="button" onClick={() => setRetryCount((c) => c + 1)} className="ps-btn text-sm">
              {t("common.retry")}
            </button>
          </div>
        ) : data?.items?.length ? (
          <>
            <div className="flex flex-wrap justify-center items-stretch gap-4">
              {data.items.map((skill: Skill) => (
                <div key={skill.id} className="w-full md:w-[calc(50%_-_0.5rem)] lg:w-[calc(33.333%_-_0.667rem)]">
                  <SkillCard skill={skill} onShowDetail={handleShowDetail} />
                </div>
              ))}
            </div>
            {data.total_pages > 1 && (
              <div className="mt-8">
                <Pagination
                  page={page}
                  totalPages={data.total_pages}
                  onPageChange={setPage}
                />
              </div>
            )}
          </>
        ) : (
          <p className="text-center text-[var(--ps-text-muted)] py-16">
            {lang === "zh" ? "该分类下暂无技能。" : "No skills found in this category."}
          </p>
        )}

        {/* Back to home */}
        <div className="text-center mt-12">
          <Link
            to="/?tab=explore"
            className="ps-btn ps-btn-primary"
          >
            {lang === "zh" ? "浏览全部技能" : "Explore All Skills"}
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
