import { useCallback, useEffect, useState } from "react";
import {
  adminCreateSearchQuery,
  adminDeleteSearchQuery,
  adminFetchSearchQueries,
} from "../../api/client";
import type { SearchQueryData } from "../../types/skill";

interface Props {
  token: string;
}

function errMsg(err: unknown): string {
  return err instanceof Error ? err.message : "Operation failed";
}

export function SearchQueriesPage({ token }: Props) {
  const [queries, setQueries] = useState<SearchQueryData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newQuery, setNewQuery] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  const load = useCallback(() => setReloadTick((n) => n + 1), []);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      setLoading(true);
      adminFetchSearchQueries(token)
        .then((res) => { if (!cancelled) setQueries(res); })
        .catch((err: unknown) => { if (!cancelled) setError(errMsg(err)); })
        .finally(() => { if (!cancelled) setLoading(false); });
    });
    return () => { cancelled = true; };
  }, [token, reloadTick]);

  const handleAdd = async () => {
    if (!newQuery.trim()) return;
    try {
      await adminCreateSearchQuery(token, newQuery.trim());
      setNewQuery("");
      load();
    } catch (err: unknown) {
      setError(errMsg(err));
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Remove this search query?")) return;
    try {
      await adminDeleteSearchQuery(token, id);
      load();
    } catch (err: unknown) {
      setError(errMsg(err));
    }
  };

  return (
    <div>
      <h2 className="text-lg font-semibold text-[var(--ps-text-primary)] mb-4">Search Queries</h2>

      {error && <div role="alert" className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 text-[var(--ps-neon-pink)] text-sm rounded-lg">{error}</div>}

      <div className="flex flex-col sm:flex-row gap-2 mb-6">
        <input
          value={newQuery}
          onChange={(e) => setNewQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          aria-label="New search query"
          placeholder='e.g. mcp-server in:name,topics'
          className="ps-input flex-1 text-sm"
        />
        <button
          type="button"
          onClick={handleAdd}
          className="ps-btn ps-btn-primary text-sm min-h-11"
        >
          Add
        </button>
      </div>

      {loading ? (
        <div className="text-sm text-[var(--ps-text-muted)]">Loading...</div>
      ) : (
        <div className="border rounded-xl overflow-x-auto" style={{ background: "var(--ps-bg-surface)", borderColor: "var(--ps-border)" }}>
          <table className="w-full text-sm min-w-[520px]">
            <thead className="border-b" style={{ background: "var(--ps-bg-elevated)", borderColor: "var(--ps-border)" }}>
              <tr>
                <th className="text-left px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Query</th>
                <th className="text-left px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Active</th>
                <th className="text-left px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Added</th>
                <th className="text-right px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {queries.map((q) => (
                <tr key={q.id} className="border-b last:border-b-0 transition-colors hover:bg-[var(--hover-surface)]" style={{ borderColor: "var(--ps-border)" }}>
                  <td className="px-4 py-3 font-mono text-xs text-[var(--ps-text-primary)]">{q.query}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 text-xs rounded-full ${q.is_active ? "bg-emerald-500/10 text-[var(--ps-neon-green)]" : "bg-rose-500/10 text-[var(--ps-neon-pink)]"}`}>
                      {q.is_active ? "Yes" : "No"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[var(--ps-text-secondary)]">{new Date(q.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(q.id)}
                      className="text-xs text-[var(--ps-neon-pink)] hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
