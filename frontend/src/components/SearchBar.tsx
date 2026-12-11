import { useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  RiSearch2Line,
  RiCloseLine,
  RiTimeLine,
  RiStarFill,
} from "@remixicon/react";
import { fetchQuickSearch } from "../api/client";
import { useI18n } from "../i18n/I18nContext";
import { useRecentSearches } from "../hooks/useRecentSearches";
import type { SearchSuggestion } from "../types/skill";

interface Props {
  searchSuggestions?: typeof fetchQuickSearch;
  value: string;
  onChange: (value: string) => void;
}

const HOT_KEYWORDS = [
  "mcp-server",
  "claude",
  "agent",
  "codex",
  "python",
  "typescript",
];

export function SearchBar({ value, onChange, searchSuggestions = fetchQuickSearch }: Props) {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const {
    searches: recentSearches,
    addSearch,
    clearSearches,
  } = useRecentSearches();
  const [local, setLocal] = useState(value);
  const [results, setResults] = useState<SearchSuggestion[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [searching, setSearching] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const activeId = showDropdown && !searching && activeIdx >= 0 && results[activeIdx]
    ? `${listId}-${results[activeIdx].id}` : undefined;

  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
  }, [activeId]);

  useEffect(() => {
    setLocal(value);
  }, [value]);

  useEffect(
    () => () => {
      clearTimeout(timer.current);
    },
    []
  );

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    if (!showDropdown || !local.trim()) return;
    let cancelled = false;
    const timeout = setTimeout(async () => {
      if (!cancelled) setSearching(true);
      try {
        const items = await searchSuggestions(local, 6);
        if (!cancelled) setResults(items);
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 200);
    return () => { cancelled = true; clearTimeout(timeout); };
  }, [searchSuggestions, local, showDropdown]);

  const handleChange = (v: string) => {
    setLocal(v);
    setSearching(!!v.trim());
    setActiveIdx(-1);
    setShowDropdown(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onChange(v), 400);
    setResults([]);
  };

  const handleClear = () => {
    setSearching(false);
    setLocal("");
    setResults([]);
    setShowDropdown(false);
    clearTimeout(timer.current);
    onChange("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { setActiveIdx(-1); setShowDropdown(false); return; }
    if (e.key === "ArrowDown" && !showDropdown) {
      e.preventDefault();
      setActiveIdx(-1);
      setShowDropdown(true);
      return;
    }
    if (!showDropdown || results.length === 0) {
      if (e.key === "Enter") {
        setShowDropdown(false);
        if (local.trim()) addSearch(local.trim());
      }
      return;
    }
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActiveIdx((prev) => Math.min(prev + 1, results.length - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActiveIdx((prev) => Math.max(prev - 1, -1));
        break;
      case "Enter":
        e.preventDefault();
        if (activeId) {
          navigate(`/skill/${results[activeIdx].repo_full_name}`);
          setShowDropdown(false);
          addSearch(results[activeIdx].repo_name);
        } else {
          setShowDropdown(false);
          if (local.trim()) addSearch(local.trim());
        }
        break;
      case "Escape":
        setShowDropdown(false);
        break;
    }
  };

  const handleFocus = () => {
    setShowDropdown(true);
  };

  const handleHotKeyword = (keyword: string) => {
    clearTimeout(timer.current);
    setActiveIdx(-1);
    setLocal(keyword);
    setResults([]);
    setSearching(true);
    onChange(keyword);

    setShowDropdown(true);
    addSearch(keyword);
    inputRef.current?.focus();
  };

  const isSaved = searchSuggestions !== fetchQuickSearch;
  const expanded = showDropdown && (!!local.trim() || !isSaved);

  return (
    <div className="relative" ref={containerRef} onBlur={e => {
      if (!e.currentTarget.contains(e.relatedTarget)) { setShowDropdown(false); setActiveIdx(-1); }
    }}>
      <RiSearch2Line
        className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 z-10"
        style={{ color: "var(--ps-text-muted)" }}
      />
      <input
        ref={inputRef}
        type="text"
        value={local}
        onChange={(e) => handleChange(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
        placeholder={!isSaved ? t("explore.search") : (lang === "zh" ? "搜索收藏…" : "Search saved projects…")}
        aria-label={isSaved ? t("search.saved") : t("search.skills")}
            role="combobox" aria-autocomplete="list" aria-expanded={expanded} aria-controls={showDropdown && results.length > 0 ? listId : undefined}
            aria-activedescendant={activeId}
        className="w-full bg-[var(--ps-bg-input)] text-[var(--ps-text-primary)] border border-[var(--ps-border)] focus:border-[var(--ps-neon-cyan)]/50 focus:ring-2 focus:ring-[var(--ps-neon-cyan)]/15 transition-all duration-200 outline-none rounded-xl text-sm"
        style={{ paddingLeft: "40px", paddingRight: "44px", height: "44px" }}
      />
      {local && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-0.5 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center rounded-lg cursor-pointer z-10 transition-colors text-[var(--ps-text-muted)] hover:text-[var(--ps-neon-cyan)]"
          style={{ color: "var(--ps-text-muted)" }}
          aria-label={t("search.clear")}
        >
          <RiCloseLine className="w-4 h-4" />
        </button>
      )}

      {/* Dropdown */}
      {expanded && (
        <div
          className="absolute top-full left-0 right-0 mt-2 rounded-xl border border-[var(--ps-border)] overflow-hidden z-[100]"
          style={{
            boxShadow:
              "0 12px 40px rgba(0, 0, 0, 0.5), 0 0 30px rgba(0, 240, 255, 0.03)",
            background: "var(--ps-bg-surface)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
          }}
        >
          {/* Recent searches when empty */}
          {!local.trim() && recentSearches.length > 0 && (
            <div
              className="px-3 py-2"
              style={{ borderBottom: "1px solid var(--ps-border)" }}
            >
              <div className="flex items-center justify-between mb-1">
                <span
                  className="text-xs uppercase tracking-wide font-semibold"
                  style={{ color: "var(--ps-text-muted)" }}
                >
                  {t("search.recent")}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    clearSearches();
                  }}
                  className="min-h-11 px-2 text-xs transition-colors cursor-pointer"
                  style={{ color: "var(--ps-text-muted)" }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.color = "var(--ps-neon-pink)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.color = "var(--ps-text-muted)")
                  }
                >
                  {t("search.clearRecent")}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {recentSearches.map((query) => (
                  <button
                    type="button"
                    key={query}
                    onClick={() => handleHotKeyword(query)}
                    className="min-h-11 px-2 py-1 rounded text-xs border border-[var(--ps-border)] text-[var(--ps-text-secondary)] hover:text-[var(--ps-text-primary)] hover:border-[var(--ps-border-glow)] bg-[var(--ps-bg-input)] cursor-pointer flex items-center gap-1 transition-colors"
                  >
                    <RiTimeLine className="w-2.5 h-2.5" />
                    {query}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Hot keywords when empty */}
          {!local.trim() && (
            <div
              className="px-3 py-2.5"
              style={{ borderBottom: "1px solid var(--ps-border)" }}
            >
              <span
                className="text-xs uppercase tracking-wide font-semibold"
                style={{ color: "var(--ps-text-muted)" }}
              >
                {t("search.hotKeywords")}
              </span>
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {HOT_KEYWORDS.map((kw) => (
                  <button
                    type="button"
                    key={kw}
                    onClick={() => handleHotKeyword(kw)}
                    className="min-h-11 px-2 py-1 rounded text-xs border border-[var(--ps-border-glow)] text-[var(--ps-neon-cyan)] hover:bg-[var(--hover-surface)] cursor-pointer transition-colors duration-200"
                  >
                    {kw}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Loading */}
          {searching && local.trim() && (
            <div className="px-3 py-4 text-center" role="status">
              <div
                className="w-4 h-4 border-2 rounded-full animate-spin mx-auto"
                style={{
                  borderColor: "var(--ps-neon-cyan)",
                  borderTopColor: "transparent",
                }}
              />
              <span className="sr-only">{t("detail.loading")}</span>
            </div>
          )}

          {/* Results */}
          {!searching && results.length > 0 && (
            <div id={listId} role="listbox" aria-label={t("search.suggestions")} className="max-h-72 overflow-y-auto">
              {results.map((skill, i) => {
                return (
                  <div
                    key={skill.id}
                    id={`${listId}-${skill.id}`} role="option" aria-selected={i === activeIdx}
                    onMouseDown={e => e.preventDefault()}
                    onClick={() => {
                      navigate(`/skill/${skill.repo_full_name}`);
                      setShowDropdown(false);
                      addSearch(skill.repo_name);
                    }}
                    onMouseEnter={() => setActiveIdx(i)}
                    className="flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors"
                    style={{
                      background:
                        i === activeIdx
                          ? "var(--hover-surface)"
                          : "transparent",
                    }}
                  >
                    <img
                      src={skill.author_avatar_url}
                      alt=""
                      width={28}
                      height={28}
                      className="w-7 h-7 rounded-full shrink-0 border border-[var(--ps-border)]"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="text-sm font-medium truncate"
                          style={{ color: "var(--ps-text-primary)" }}
                        >
                          {skill.repo_name}
                        </span>
                        <span
                          className="text-[11px] shrink-0"
                          style={{ color: "var(--ps-text-muted)" }}
                        >
                          {skill.author_name}
                        </span>
                      </div>
                      <p
                        className="text-xs truncate"
                        style={{ color: "var(--ps-text-secondary)" }}
                      >
                        {skill.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className="text-xs flex items-center gap-0.5"
                        style={{ color: "var(--ps-text-secondary)" }}
                      >
                        <RiStarFill
                          className="w-3 h-3 text-[var(--ps-neon-amber)]"
                        />
                        {skill.stars.toLocaleString()}
                      </span>

                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* No results */}
          {!searching && local.trim() && results.length === 0 && (
            <div
              className="px-3 py-4 text-center text-sm"
              style={{ color: "var(--ps-text-muted)" }}
            >
              {t("explore.noResults")}
            </div>
          )}

          {/* Keyboard hint */}
          {results.length > 0 && (
            <div
              className="px-3 py-1.5 flex flex-wrap items-center gap-3 text-xs"
              style={{
                borderTop: "1px solid var(--ps-border)",
                background: "var(--ps-bg-elevated)",
                color: "var(--ps-text-muted)",
              }}
            >
              <span className="flex items-center gap-1">
                <kbd
                  className="px-1 py-0.5 rounded text-[11px]"
                  style={{
                    background: "var(--ps-bg-card)",
                    border: "1px solid var(--ps-border)",
                  }}
                >
                  ↑↓
                </kbd>
                {t("search.navigate")}
              </span>
              <span className="flex items-center gap-1">
                <kbd
                  className="px-1 py-0.5 rounded text-[11px]"
                  style={{
                    background: "var(--ps-bg-card)",
                    border: "1px solid var(--ps-border)",
                  }}
                >
                  Enter
                </kbd>
                {t("search.select")}
              </span>
              <span className="flex items-center gap-1">
                <kbd
                  className="px-1 py-0.5 rounded text-[11px]"
                  style={{
                    background: "var(--ps-bg-card)",
                    border: "1px solid var(--ps-border)",
                  }}
                >
                  Esc
                </kbd>
                {t("search.close")}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
