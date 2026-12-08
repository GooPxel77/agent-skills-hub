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
import type { PaginatedSkills, Skill } from "../types/skill";

const CATEGORY_LABELS: Record<string, string> = {
  "mcp-server": "MCP Server",
  "claude-skill": "Claude Skill",
  "codex-skill": "Codex Skill",
  "agent-tool": "Agent Tool",
  "prompt-library": "Prompt Library",
  "ai-coding-assistant": "AI Coding Assistant",
  uncategorized: "AI Tool",
};

const ALL_CATEGORIES = Object.keys(CATEGORY_LABELS);

export function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const { lang } = useI18n();
  const navigate = useNavigate();
  const [data, setData] = useState<PaginatedSkills | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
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

  const catLabel = CATEGORY_LABELS[slug || ""] || slug || "AI Tool";

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    window.scrollTo(0, 0);
    Promise.resolve().then(async () => {
      if (cancelled) return;
      setLoading(true);
      setError(null);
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
      } catch (err: unknown) {
        if (!cancelled) {
          setData(null);
          setError(err instanceof Error ? err.message : "Failed to load category");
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

  const title = `Best ${catLabel} Tools - Open Source Agent Skills | Agent Skills Hub`;
  const description = `Discover the top open-source ${catLabel} tools. Browse by stars, quality, and compatibility on Agent Skills Hub.`;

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
          {catLabel} Tools
        </h1>
        <p className="text-sm sm:text-base text-[var(--ps-text-secondary)] mb-6">
          {data?.total
            ? lang === "zh"
              ? `共收录 ${data.total.toLocaleString()} 个开源 ${catLabel} 工具，按 GitHub Stars 排序`
              : `${data.total.toLocaleString()} open-source ${catLabel.toLowerCase()} tools ranked by stars`
            : lang === "zh"
              ? `正在加载 ${catLabel} 工具...`
              : `Loading ${catLabel.toLowerCase()} tools...`}
        </p>

        {/* Other category links */}
        <div className="flex flex-wrap gap-2 mb-8">
          {ALL_CATEGORIES.filter((c) => c !== slug).map((c) => (
            <Link
              key={c}
              to={`/category/${c}`}
              className="min-h-11 inline-flex items-center px-3.5 py-1.5 text-sm rounded-full border border-[var(--ps-border)] bg-[var(--ps-bg-elevated)] text-[var(--ps-text-secondary)] hover:border-[var(--ps-border-glow)] hover:text-[var(--ps-neon-cyan)] transition-colors"
            >
              {CATEGORY_LABELS[c]}
            </Link>
          ))}
        </div>

        {/* Skills grid */}
        {loading ? (
          <SkeletonCards count={12} />
        ) : error ? (
          <div role="alert" className="p-6 rounded-xl border border-[var(--ps-border)] bg-[var(--ps-bg-card)] text-center space-y-3">
            <p className="text-sm text-[var(--ps-neon-pink)]">{error}</p>
            <button type="button" onClick={() => setRetryCount((c) => c + 1)} className="ps-btn text-sm">
              {lang === "zh" ? "重试" : "Try again"}
            </button>
          </div>
        ) : data?.items?.length ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.items.map((skill: Skill) => (
                <SkillCard
                  key={skill.id}
                  skill={skill}
                  onShowDetail={handleShowDetail}
                />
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
