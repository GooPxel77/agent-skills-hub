import { useCallback, useEffect, useState } from "react";
import {
  adminFetchMasterApplications,
  adminApproveMasterApplication,
  adminRejectMasterApplication,
} from "../../api/client";

interface MasterApplicationData {
  id: number;
  github: string;
  name: string;
  bio: string | null;
  repo_urls: string;
  status: string;
  created_at: string;
}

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

export function MasterApplicationsPage({ token }: Props) {
  const [apps, setApps] = useState<MasterApplicationData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [reloadTick, setReloadTick] = useState(0);

  const load = useCallback(() => setReloadTick((n) => n + 1), []);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      setLoading(true);
      adminFetchMasterApplications(token)
        .then((res) => { if (!cancelled) setApps(res); })
        .catch((err: unknown) => { if (!cancelled) setError(errMsg(err)); })
        .finally(() => { if (!cancelled) setLoading(false); });
    });
    return () => { cancelled = true; };
  }, [token, reloadTick]);

  const handleApprove = async (id: number) => {
    try {
      await adminApproveMasterApplication(token, id);
      load();
    } catch (err: unknown) {
      setError(errMsg(err));
    }
  };

  const handleReject = async (id: number) => {
    try {
      await adminRejectMasterApplication(token, id);
      load();
    } catch (err: unknown) {
      setError(errMsg(err));
    }
  };

  const filtered = filter === "all" ? apps : apps.filter((a) => a.status === filter);
  const pendingCount = apps.filter((a) => a.status === "pending").length;

  const parseRepoUrls = (urls: string): string[] => {
    try {
      return JSON.parse(urls);
    } catch {
      return urls ? [urls] : [];
    }
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <h2 className="text-lg font-semibold text-[var(--ps-text-primary)]">Master Applications</h2>
        {pendingCount > 0 && (
          <span className="px-2 py-0.5 text-xs font-bold bg-amber-500/15 text-[var(--ps-neon-amber)] rounded-full">
            {pendingCount} pending
          </span>
        )}
      </div>

      {error && <div role="alert" className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 text-[var(--ps-neon-pink)] text-sm rounded-lg">{error}</div>}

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
          <table className="w-full text-sm min-w-[720px]">
            <thead className="border-b" style={{ background: "var(--ps-bg-elevated)", borderColor: "var(--ps-border)" }}>
              <tr>
                <th className="text-left px-4 py-3 font-medium text-[var(--ps-text-secondary)]">GitHub</th>
                <th className="text-left px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Name</th>
                <th className="text-left px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Bio</th>
                <th className="text-left px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Repos</th>
                <th className="text-left px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Status</th>
                <th className="text-left px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Submitted</th>
                <th className="text-right px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-[var(--ps-text-muted)]">
                    No applications found
                  </td>
                </tr>
              )}
              {filtered.map((a) => (
                <tr key={a.id} className="border-b last:border-b-0 transition-colors hover:bg-[var(--hover-surface)]" style={{ borderColor: "var(--ps-border)" }}>
                  <td className="px-4 py-3">
                    <a
                      href={`https://github.com/${a.github}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-[var(--ps-neon-cyan)] hover:underline"
                    >
                      @{a.github}
                    </a>
                  </td>
                  <td className="px-4 py-3 text-[var(--ps-text-primary)]">{a.name}</td>
                  <td className="px-4 py-3 text-[var(--ps-text-secondary)] max-w-48 truncate">{a.bio || "-"}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-0.5">
                      {parseRepoUrls(a.repo_urls).map((url, i) => (
                        <a
                          key={i}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-[var(--ps-neon-cyan)] hover:underline truncate max-w-40 block"
                        >
                          {url.replace(/https?:\/\/github\.com\//, "")}
                        </a>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 text-xs font-medium rounded-full border ${statusBadge[a.status] || statusBadge.pending}`}>
                      {a.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[var(--ps-text-secondary)]">
                    {new Date(a.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {a.status === "pending" && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleApprove(a.id)}
                            className="min-h-8 px-2.5 py-1 text-xs font-medium bg-emerald-500/10 text-[var(--ps-neon-green)] rounded-md border border-emerald-500/30 hover:bg-emerald-500/20 transition-colors cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReject(a.id)}
                            className="min-h-8 px-2.5 py-1 text-xs font-medium bg-rose-500/10 text-[var(--ps-neon-pink)] rounded-md border border-rose-500/30 hover:bg-rose-500/20 transition-colors cursor-pointer"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {a.status === "rejected" && (
                        <button
                          type="button"
                          onClick={() => handleApprove(a.id)}
                          className="min-h-8 px-2.5 py-1 text-xs font-medium bg-emerald-500/10 text-[var(--ps-neon-green)] rounded-md border border-emerald-500/30 hover:bg-emerald-500/20 transition-colors cursor-pointer"
                        >
                          Approve
                        </button>
                      )}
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
