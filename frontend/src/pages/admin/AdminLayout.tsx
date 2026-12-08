import { useEffect, useState } from "react";
import { adminFetchMasters } from "../../api/client";
import type { MasterData } from "../../types/skill";
import { Link } from "react-router-dom";
import { MastersPage } from "./MastersPage";
import { MasterApplicationsPage } from "./MasterApplicationsPage";
import { ExtraReposPage } from "./ExtraReposPage";
import { SearchQueriesPage } from "./SearchQueriesPage";
import { SkillsPage } from "./SkillsPage";
import { SyncPage } from "./SyncPage";

type AdminTab = "masters" | "applications" | "skills" | "repos" | "queries" | "sync";

const TABS: { key: AdminTab; label: string }[] = [
  { key: "masters", label: "Masters" },
  { key: "applications", label: "Applications" },
  { key: "skills", label: "Skills" },
  { key: "repos", label: "Extra Repos" },
  { key: "queries", label: "Search Queries" },
  { key: "sync", label: "Sync" },
];

export function AdminLayout() {
  const [candidate, setCandidate] = useState(() => localStorage.getItem("admin_token") || "");
  const [tokenInput, setTokenInput] = useState(candidate);
  const [token, setToken] = useState("");
  const [initialMasters, setInitialMasters] = useState<MasterData[]>();
  const [tab, setTab] = useState<AdminTab>("masters");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!candidate) return;
    let cancelled = false;
    adminFetchMasters(candidate).then(masters => {
      if (cancelled) return;
      localStorage.setItem("admin_token", candidate);
      setInitialMasters(masters);
      setToken(candidate);
    }).catch((err: unknown) => {
      if (cancelled) return;
      const invalid = /unauthorized|invalid admin token|API error (401|403)/i.test(String(err));
      setError(invalid ? "Invalid admin token. Check it and try again." : "Could not verify your token. Check the connection and try again.");
      if (invalid) localStorage.removeItem("admin_token");
    }).finally(() => { if (!cancelled) setCandidate(""); });
    return () => { cancelled = true; };
  }, [candidate]);

  const handleLogout = () => {
    setToken("");
    setTokenInput("");
    setInitialMasters(undefined);
    setTab("masters");
    localStorage.removeItem("admin_token");
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "var(--ps-bg-base)" }}>
        <form onSubmit={e => {
          e.preventDefault();
          if (candidate) return;
          const value = tokenInput.trim();
          setError(value ? "" : "Enter your admin token.");
          setCandidate(value);
        }} className="p-8 rounded-2xl shadow-lg border w-full max-w-md" style={{ background: "var(--ps-bg-surface)", borderColor: "var(--ps-border)" }}>
          <h1 className="text-xl font-bold mb-1" style={{ color: "var(--ps-text-primary)" }}>Admin Login</h1>
          <p className="text-sm mb-6" style={{ color: "var(--ps-text-secondary)" }}>Enter your admin token to continue</p>
          <input
            type="password"
            value={tokenInput}
            onChange={(e) => { setTokenInput(e.target.value); setError(""); }}
            disabled={!!candidate}
            aria-describedby={error ? "admin-login-error" : undefined}
            aria-label="Admin token"
            placeholder="Admin token..."
            className="ps-input"
          />
          {error && <p id="admin-login-error" role="alert" className="mt-2 text-sm text-[var(--ps-neon-pink)]">{error}</p>}
          <button
            type="submit"
            disabled={!!candidate}
            className="ps-btn ps-btn-primary w-full mt-4 text-sm"
          >
            {candidate ? "Verifying…" : "Login"}
          </button>
          <Link
            to="/"
            className="block mt-4 text-center text-sm hover:underline"
            style={{ color: "var(--ps-text-secondary)" }}
          >
            Back to Home
          </Link>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: "var(--ps-bg-base)" }}>
      {/* Header */}
      <header className="border-b sticky top-0 z-10 backdrop-blur-xl" style={{ background: "var(--surface-overlay)", borderColor: "var(--ps-border)" }}>
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="text-sm hover:underline" style={{ color: "var(--ps-text-secondary)" }}>Home</Link>
            <span style={{ color: "var(--ps-text-muted)" }}>/</span>
            <h1 className="text-lg font-bold" style={{ color: "var(--ps-text-primary)" }}>Admin</h1>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="min-h-11 px-3.5 py-1.5 text-xs rounded-lg border transition-colors cursor-pointer"
            style={{ color: "var(--ps-neon-pink)", borderColor: "rgba(244, 63, 94, 0.35)" }}
          >
            Logout
          </button>
        </div>
        {/* Tab nav */}
        <div className="max-w-7xl mx-auto px-4 flex gap-1 border-t overflow-x-auto scrollbar-hide" style={{ borderColor: "var(--ps-border)" }}>
          {TABS.map((t) => (
            <button
              type="button"
              key={t.key}
              onClick={() => { if (tab !== t.key) setInitialMasters(undefined); setTab(t.key); }}
              className="min-h-11 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                borderBottomColor: tab === t.key ? "var(--ps-neon-cyan)" : "transparent",
                color: tab === t.key ? "var(--ps-neon-cyan)" : "var(--ps-text-secondary)",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {tab === "masters" && <MastersPage token={token} initialMasters={initialMasters} />}
        {tab === "applications" && <MasterApplicationsPage token={token} />}
        {tab === "skills" && <SkillsPage token={token} />}
        {tab === "repos" && <ExtraReposPage token={token} />}
        {tab === "queries" && <SearchQueriesPage token={token} />}
        {tab === "sync" && <SyncPage token={token} />}
      </main>
    </div>
  );
}
