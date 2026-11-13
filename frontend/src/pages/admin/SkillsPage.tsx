import { useCallback, useEffect, useRef, useState } from "react";
import { adminDeleteSkill, adminFetchSkills } from "../../api/client";
import type { Skill } from "../../types/skill";

interface Props {
  token: string;
}

function errMsg(err: unknown): string {
  return err instanceof Error ? err.message : "Operation failed";
}

export function SkillsPage({ token }: Props) {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reloadTick, setReloadTick] = useState(0);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const load = useCallback(() => setReloadTick((n) => n + 1), []);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      setLoading(true);
      adminFetchSkills(token, page, search || undefined)
        .then((res) => { if (!cancelled) setSkills(res); })
        .catch((err: unknown) => { if (!cancelled) setError(errMsg(err)); })
        .finally(() => { if (!cancelled) setLoading(false); });
    });
    return () => { cancelled = true; };
  }, [token, page, search, reloadTick]);

  const handleSearchChange = (val: string) => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setSearch(val);
      setPage(1);
    }, 300);
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Delete skill ${name}? This cannot be undone.`)) return;
    try {
      await adminDeleteSkill(token, id);
      load();
    } catch (err: unknown) {
      setError(errMsg(err));
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-[var(--ps-text-primary)]">Skills Management</h2>
        <div className="text-sm text-[var(--ps-text-muted)]">{skills.length} results</div>
      </div>

      {error && <div role="alert" className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 text-[var(--ps-neon-pink)] text-sm rounded-lg">{error}</div>}

      <input
        defaultValue={search}
        onChange={(e) => handleSearchChange(e.target.value)}
        aria-label="Search skills"
        placeholder="Search skills..."
        className="ps-input w-full mb-4 text-sm"
      />

      {loading ? (
        <div className="text-sm text-[var(--ps-text-muted)]">Loading...</div>
      ) : (
        <div className="border rounded-xl overflow-x-auto" style={{ background: "var(--ps-bg-surface)", borderColor: "var(--ps-border)" }}>
          <table className="w-full text-sm min-w-[640px]">
            <thead className="border-b" style={{ background: "var(--ps-bg-elevated)", borderColor: "var(--ps-border)" }}>
              <tr>
                <th className="text-left px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Name</th>
                <th className="text-left px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Author</th>
                <th className="text-left px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Category</th>
                <th className="text-right px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Stars</th>
                <th className="text-right px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Score</th>
                <th className="text-right px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {skills.map((s) => (
                <tr key={s.id} className="border-b last:border-b-0 transition-colors hover:bg-[var(--hover-surface)]" style={{ borderColor: "var(--ps-border)" }}>
                  <td className="px-4 py-3">
                    <div className="font-medium truncate max-w-[200px] text-[var(--ps-text-primary)]">{s.repo_name}</div>
                    <div className="text-xs text-[var(--ps-text-muted)] truncate">{s.repo_full_name}</div>
                  </td>
                  <td className="px-4 py-3 text-[var(--ps-text-secondary)]">{s.author_name}</td>
                  <td className="px-4 py-3">
                    <span className="ps-badge-purple text-xs">
                      {s.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-[var(--ps-text-primary)]">{s.stars.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right font-medium text-[var(--ps-text-primary)]">{s.score.toFixed(1)}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(s.id, s.repo_name)}
                      className="text-xs text-[var(--ps-neon-pink)] hover:underline cursor-pointer"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex justify-center gap-2 mt-4">
        <button
          type="button"
          onClick={() => setPage(Math.max(1, page - 1))}
          disabled={page <= 1}
          className="ps-btn text-sm min-h-10 disabled:opacity-30"
        >
          Prev
        </button>
        <span className="px-3 py-1.5 text-sm text-[var(--ps-text-secondary)] flex items-center">Page {page}</span>
        <button
          type="button"
          onClick={() => setPage(page + 1)}
          disabled={skills.length < 50}
          className="ps-btn text-sm min-h-10 disabled:opacity-30"
        >
          Next
        </button>
      </div>
    </div>
  );
}
