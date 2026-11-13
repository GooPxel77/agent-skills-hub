import { useCallback, useEffect, useState } from "react";
import {
  adminApproveExtraRepo,
  adminCreateExtraRepo,
  adminDeleteExtraRepo,
  adminFetchExtraRepos,
  adminRejectExtraRepo,
} from "../../api/client";
import type { ExtraRepoData } from "../../types/skill";

interface Props {
  token: string;
}

const statusBadge: Record<string, string> = {
  pending: "bg-amber-500/10 text-[var(--ps-neon-amber)] border-amber-500/30",
  approved: "bg-emerald-500/10 text-[var(--ps-neon-green)] border-emerald-500/30",
  rejected: "bg-rose-500/10 text-[var(--ps-neon-pink)] border-rose-500/30",
};

function errMsg(err: unknown): string {
  return err instanceof Error ? err.message : "Operation failed";
}

export function ExtraReposPage({ token }: Props) {
  const [repos, setRepos] = useState<ExtraRepoData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newRepo, setNewRepo] = useState("");
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [reloadTick, setReloadTick] = useState(0);

  const load = useCallback(() => setReloadTick((n) => n + 1), []);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      setLoading(true);
      adminFetchExtraRepos(token)
        .then((res) => { if (!cancelled) setRepos(res); })
        .catch((err: unknown) => { if (!cancelled) setError(errMsg(err)); })
        .finally(() => { if (!cancelled) setLoading(false); });
    });
    return () => { cancelled = true; };
  }, [token, reloadTick]);

  const handleAdd = async () => {
    if (!newRepo.includes("/")) return;
    try {
      await adminCreateExtraRepo(token, newRepo.trim());
      setNewRepo("");
      load();
    } catch (err: unknown) {
      setError(errMsg(err));
    }
  };

  const handleApprove = async (id: number) => {
    try {
      await adminApproveExtraRepo(token, id);
      load();
    } catch (err: unknown) {
      setError(errMsg(err));
    }
  };

  const handleReject = async (id: number) => {
    try {
      await adminRejectExtraRepo(token, id);
      load();
    } catch (err: unknown) {
      setError(errMsg(err));
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Remove ${name}?`)) return;
    try {
      await adminDeleteExtraRepo(token, id);
      load();
    } catch (err: unknown) {
      setError(errMsg(err));
    }
  };

  const filtered = filter === "all" ? repos : repos.filter((r) => r.status === filter);
  const pendingCount = repos.filter((r) => r.status === "pending").length;

  return (
    <div>
      <div className="flex items-center gap-3 mb-2">
        <h2 className="text-lg font-semibold text-[var(--ps-text-primary)]">Submissions & Extra Repos</h2>
        {pendingCount > 0 && (
          <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-amber-500/15 text-[var(--ps-neon-amber)]">
            {pendingCount} pending
          </span>
        )}
      </div>
      <p className="text-xs text-[var(--ps-text-muted)] mb-4">
        Approved repos will be fetched from GitHub and added to Skills on the next sync run (periodically or by manual trigger).
      </p>

      {error && <div role="alert" className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 text-[var(--ps-neon-pink)] text-sm rounded-lg">{error}</div>}

      {/* Add new repo */}
      <div className="flex flex-col sm:flex-row gap-2 mb-4">
        <input
          value={newRepo}
          onChange={(e) => setNewRepo(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          aria-label="Repository owner and name"
          placeholder="owner/repo (e.g. joeseesun/skill-publisher)"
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

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-1 mb-4 rounded-lg p-1 w-fit border" style={{ background: "var(--ps-bg-elevated)", borderColor: "var(--ps-border)" }}>
        {(["all", "pending", "approved", "rejected"] as const).map((f) => (
          <button
            type="button"
            key={f}
            onClick={() => setFilter(f)}
            className="min-h-9 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer"
            style={
              filter === f
                ? { background: "var(--ps-bg-surface)", color: "var(--ps-text-primary)", boxShadow: "0 1px 2px rgba(0,0,0,0.08)" }
                : { color: "var(--ps-text-secondary)" }
            }
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
            {f === "pending" && pendingCount > 0 && ` (${pendingCount})`}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-sm text-[var(--ps-text-muted)]">Loading...</div>
      ) : (
        <div className="border rounded-xl overflow-x-auto" style={{ background: "var(--ps-bg-surface)", borderColor: "var(--ps-border)" }}>
          <table className="w-full text-sm min-w-[540px]">
            <thead className="border-b" style={{ background: "var(--ps-bg-elevated)", borderColor: "var(--ps-border)" }}>
              <tr>
                <th className="text-left px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Full Name</th>
                <th className="text-left px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Status</th>
                <th className="text-left px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Submitted</th>
                <th className="text-right px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-[var(--ps-text-muted)]">
                    No submissions found
                  </td>
                </tr>
              )}
              {filtered.map((r) => (
                <tr key={r.id} className="border-b last:border-b-0 transition-colors hover:bg-[var(--hover-surface)]" style={{ borderColor: "var(--ps-border)" }}>
                  <td className="px-4 py-3">
                    <a
                      href={`https://github.com/${r.full_name}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-[var(--ps-neon-cyan)] hover:underline"
                    >
                      {r.full_name}
                    </a>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 text-xs font-medium rounded-full border ${statusBadge[r.status] || statusBadge.pending}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[var(--ps-text-secondary)]">
                    {new Date(r.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {r.status === "pending" && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleApprove(r.id)}
                            className="min-h-8 px-2.5 py-1 text-xs font-medium bg-emerald-500/10 text-[var(--ps-neon-green)] rounded-md border border-emerald-500/30 hover:bg-emerald-500/20 transition-colors cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReject(r.id)}
                            className="min-h-8 px-2.5 py-1 text-xs font-medium bg-rose-500/10 text-[var(--ps-neon-pink)] rounded-md border border-rose-500/30 hover:bg-rose-500/20 transition-colors cursor-pointer"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {r.status === "rejected" && (
                        <button
                          type="button"
                          onClick={() => handleApprove(r.id)}
                          className="min-h-8 px-2.5 py-1 text-xs font-medium bg-emerald-500/10 text-[var(--ps-neon-green)] rounded-md border border-emerald-500/30 hover:bg-emerald-500/20 transition-colors cursor-pointer"
                        >
                          Approve
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(r.id, r.full_name)}
                        className="min-h-8 px-2.5 py-1 text-xs text-[var(--ps-neon-pink)] hover:underline cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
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
