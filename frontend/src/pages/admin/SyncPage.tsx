import { useCallback, useEffect, useState } from "react";
import { adminFetchSyncLogs, adminTriggerSync } from "../../api/client";
import type { SyncLogData } from "../../types/skill";

interface Props {
  token: string;
}

function errMsg(err: unknown): string {
  return err instanceof Error ? err.message : "Operation failed";
}

export function SyncPage({ token }: Props) {
  const [logs, setLogs] = useState<SyncLogData[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  const load = useCallback(() => setReloadTick((n) => n + 1), []);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      setLoading(true);
      adminFetchSyncLogs(token)
        .then((res) => { if (!cancelled) setLogs(res); })
        .catch((err: unknown) => { if (!cancelled) setError(errMsg(err)); })
        .finally(() => { if (!cancelled) setLoading(false); });
    });
    return () => { cancelled = true; };
  }, [token, reloadTick]);

  const handleSync = async () => {
    if (!window.confirm("Are you sure you want to trigger a sync? This will fetch and update all skills data.")) return;
    setSyncing(true);
    try {
      await adminTriggerSync(token);
      // Wait a bit then refresh logs
      setTimeout(load, 2000);
    } catch (err: unknown) {
      setError(errMsg(err));
    } finally {
      setSyncing(false);
    }
  };

  const statusColor = (status: string) => {
    if (status === "completed") return "bg-emerald-500/10 text-[var(--ps-neon-green)]";
    if (status === "running") return "bg-sky-500/10 text-[var(--ps-neon-cyan)]";
    return "bg-rose-500/10 text-[var(--ps-neon-pink)]";
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-[var(--ps-text-primary)]">Sync Management</h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={load}
            className="ps-btn text-sm min-h-10"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={handleSync}
            disabled={syncing}
            className="ps-btn ps-btn-primary text-sm min-h-10 disabled:opacity-50"
          >
            {syncing ? "Starting..." : "Trigger Sync"}
          </button>
        </div>
      </div>

      {error && <div role="alert" className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 text-[var(--ps-neon-pink)] text-sm rounded-lg">{error}</div>}

      {loading ? (
        <div className="text-sm text-[var(--ps-text-muted)]">Loading...</div>
      ) : (
        <div className="border rounded-xl overflow-x-auto" style={{ background: "var(--ps-bg-surface)", borderColor: "var(--ps-border)" }}>
          <table className="w-full text-sm min-w-[720px]">
            <thead className="border-b" style={{ background: "var(--ps-bg-elevated)", borderColor: "var(--ps-border)" }}>
              <tr>
                <th className="text-left px-4 py-3 font-medium text-[var(--ps-text-secondary)]">ID</th>
                <th className="text-left px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Status</th>
                <th className="text-left px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Started</th>
                <th className="text-left px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Finished</th>
                <th className="text-right px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Found</th>
                <th className="text-right px-4 py-3 font-medium text-[var(--ps-text-secondary)]">New</th>
                <th className="text-right px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Updated</th>
                <th className="text-left px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Error</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b last:border-b-0 transition-colors hover:bg-[var(--hover-surface)]" style={{ borderColor: "var(--ps-border)" }}>
                  <td className="px-4 py-3 text-[var(--ps-text-secondary)]">{log.id}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 text-xs rounded-full ${statusColor(log.status)}`}>
                      {log.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[var(--ps-text-secondary)] text-xs">
                    {log.started_at ? new Date(log.started_at).toLocaleString() : "-"}
                  </td>
                  <td className="px-4 py-3 text-[var(--ps-text-secondary)] text-xs">
                    {log.finished_at ? new Date(log.finished_at).toLocaleString() : "-"}
                  </td>
                  <td className="px-4 py-3 text-right text-[var(--ps-text-primary)]">{log.repos_found}</td>
                  <td className="px-4 py-3 text-right text-[var(--ps-neon-green)]">{log.repos_new}</td>
                  <td className="px-4 py-3 text-right text-[var(--ps-neon-cyan)]">{log.repos_updated}</td>
                  <td className="px-4 py-3 text-xs text-[var(--ps-neon-pink)] max-w-[200px] truncate">
                    {log.error_message || "-"}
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
