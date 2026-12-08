import { useCallback, useEffect, useState } from "react";
import {
  adminCreateMaster,
  adminDeleteMaster,
  adminFetchMasters,
  adminUpdateMaster,
} from "../../api/client";
import type { MasterData } from "../../types/skill";

interface Props {
  token: string;
  initialMasters?: MasterData[];
}

interface EditFormState {
  name: string;
  x_handle: string;
  bio: string;
  tags: string;
  github_aliases: string;
  x_followers: string;
  x_posts_count: string;
  x_notes: string;
}

function errMsg(err: unknown): string {
  return err instanceof Error ? err.message : "Operation failed";
}

export function MastersPage({ token, initialMasters }: Props) {
  const [masters, setMasters] = useState<MasterData[]>(initialMasters ?? []);
  const [loading, setLoading] = useState(!initialMasters);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ github: "", name: "", x_handle: "", bio: "", tags: "", github_aliases: "" });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [editForm, setEditForm] = useState<EditFormState>({
    name: "", x_handle: "", bio: "", tags: "", github_aliases: "",
    x_followers: "", x_posts_count: "", x_notes: "",
  });

  const load = useCallback(() => setReloadTick((n) => n + 1), []);

  useEffect(() => {
    if (reloadTick === 0 && initialMasters) return;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      setLoading(true);
      adminFetchMasters(token)
        .then((res) => { if (!cancelled) setMasters(res); })
        .catch((err: unknown) => { if (!cancelled) setError(errMsg(err)); })
        .finally(() => { if (!cancelled) setLoading(false); });
    });
    return () => { cancelled = true; };
  }, [token, reloadTick, initialMasters]);

  const handleCreate = async () => {
    if (!form.github || !form.name) return;
    try {
      const aliases = form.github_aliases
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const tagList = form.tags
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      await adminCreateMaster(token, {
        github: form.github,
        name: form.name,
        x_handle: form.x_handle || undefined,
        bio: form.bio || undefined,
        github_aliases: aliases.length ? aliases : undefined,
        tags: tagList.length ? tagList : undefined,
      });
      setForm({ github: "", name: "", x_handle: "", bio: "", tags: "", github_aliases: "" });
      setShowForm(false);
      load();
    } catch (err: unknown) {
      setError(errMsg(err));
    }
  };

  const handleDelete = async (id: number, github: string) => {
    if (!confirm(`Deactivate master ${github}?`)) return;
    try {
      await adminDeleteMaster(token, id);
      load();
    } catch (err: unknown) {
      setError(errMsg(err));
    }
  };

  const parseTags = (raw: string): string[] => {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const startEdit = (m: MasterData) => {
    setEditingId(m.id);
    const tags = parseTags(m.tags || "[]");
    const aliases = parseTags(m.github_aliases || "[]");
    setEditForm({
      name: m.name || "",
      x_handle: m.x_handle || "",
      bio: m.bio || "",
      tags: tags.join(", "),
      github_aliases: aliases.join(", "),
      x_followers: String(m.x_followers || 0),
      x_posts_count: String(m.x_posts_count || 0),
      x_notes: m.x_notes || "",
    });
  };

  const handleSaveEdit = async () => {
    if (editingId === null) return;
    try {
      const aliases = editForm.github_aliases
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const tagList = editForm.tags
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      await adminUpdateMaster(token, editingId, {
        name: editForm.name || undefined,
        x_handle: editForm.x_handle,
        bio: editForm.bio,
        github_aliases: aliases,
        tags: tagList,
        x_followers: Number(editForm.x_followers) || 0,
        x_posts_count: Number(editForm.x_posts_count) || 0,
        x_notes: editForm.x_notes || undefined,
      });
      setEditingId(null);
      load();
    } catch (err: unknown) {
      setError(errMsg(err));
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-[var(--ps-text-primary)]">Skill Masters</h2>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="ps-btn ps-btn-primary text-sm min-h-10"
        >
          {showForm ? "Cancel" : "+ Add Master"}
        </button>
      </div>

      {error && (
        <div role="alert" className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 text-[var(--ps-neon-pink)] text-sm rounded-lg flex items-center justify-between">
          {error}
          <button type="button" onClick={() => setError("")} aria-label="Dismiss error" className="text-[var(--ps-neon-pink)] hover:opacity-80 ml-2 px-2 py-1">✕</button>
        </div>
      )}

      {showForm && (
        <div className="mb-6 p-4 border rounded-xl space-y-3" style={{ background: "var(--ps-bg-surface)", borderColor: "var(--ps-border)" }}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              value={form.github}
              onChange={(e) => setForm({ ...form, github: e.target.value })}
              placeholder="GitHub username *"
              className="ps-input text-sm"
            />
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Display name *"
              className="ps-input text-sm"
            />
            <input
              value={form.x_handle}
              onChange={(e) => setForm({ ...form, x_handle: e.target.value })}
              placeholder="X handle (optional)"
              className="ps-input text-sm"
            />
            <input
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Bio (optional)"
              className="ps-input text-sm"
            />
            <input
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="Tags (comma separated)"
              className="ps-input text-sm"
            />
            <input
              value={form.github_aliases}
              onChange={(e) => setForm({ ...form, github_aliases: e.target.value })}
              placeholder="GitHub aliases (comma separated)"
              className="ps-input text-sm"
            />
          </div>
          <button
            type="button"
            onClick={handleCreate}
            className="ps-btn ps-btn-primary text-sm min-h-10"
          >
            Create
          </button>
        </div>
      )}

      {loading ? (
        <div className="text-sm text-[var(--ps-text-muted)]">Loading...</div>
      ) : (
        <>
          {/* Edit panel (shows above table when editing) */}
          {editingId !== null && (() => {
            const m = masters.find((x) => x.id === editingId);
            if (!m) return null;
            return (
              <div className="mb-4 p-4 border rounded-xl space-y-3" style={{ background: "var(--hover-surface)", borderColor: "var(--ps-border-glow)" }}>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[var(--ps-neon-cyan)]">
                    Editing: {m.github}
                  </h3>
                  <div className="space-x-2">
                    <button type="button" onClick={handleSaveEdit} className="px-3 py-1.5 text-xs font-medium bg-emerald-500/15 text-[var(--ps-neon-green)] border border-emerald-500/30 rounded-lg hover:bg-emerald-500/25 cursor-pointer">
                      Save
                    </button>
                    <button type="button" onClick={() => setEditingId(null)} className="px-3 py-1.5 text-xs rounded-lg border cursor-pointer" style={{ background: "var(--ps-bg-surface)", color: "var(--ps-text-secondary)", borderColor: "var(--ps-border)" }}>
                      Cancel
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="text-xs text-[var(--ps-text-secondary)] mb-1 block">Name</label>
                    <input
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      className="ps-input w-full text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[var(--ps-text-secondary)] mb-1 block">X Handle</label>
                    <input
                      value={editForm.x_handle}
                      onChange={(e) => setEditForm({ ...editForm, x_handle: e.target.value })}
                      className="ps-input w-full text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[var(--ps-text-secondary)] mb-1 block">X Followers</label>
                    <input
                      value={editForm.x_followers}
                      onChange={(e) => setEditForm({ ...editForm, x_followers: e.target.value })}
                      className="ps-input w-full text-sm"
                      type="number"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[var(--ps-text-secondary)] mb-1 block">X Posts</label>
                    <input
                      value={editForm.x_posts_count}
                      onChange={(e) => setEditForm({ ...editForm, x_posts_count: e.target.value })}
                      className="ps-input w-full text-sm"
                      type="number"
                    />
                  </div>
                  <div className="lg:col-span-2">
                    <label className="text-xs text-[var(--ps-text-secondary)] mb-1 block">Bio</label>
                    <input
                      value={editForm.bio}
                      onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                      className="ps-input w-full text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[var(--ps-text-secondary)] mb-1 block">Tags (comma separated)</label>
                    <input
                      value={editForm.tags}
                      onChange={(e) => setEditForm({ ...editForm, tags: e.target.value })}
                      className="ps-input w-full text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[var(--ps-text-secondary)] mb-1 block">GitHub Aliases (comma sep)</label>
                    <input
                      value={editForm.github_aliases}
                      onChange={(e) => setEditForm({ ...editForm, github_aliases: e.target.value })}
                      className="ps-input w-full text-sm"
                    />
                  </div>
                  <div className="lg:col-span-4">
                    <label className="text-xs text-[var(--ps-text-secondary)] mb-1 block">Notes</label>
                    <input
                      value={editForm.x_notes}
                      onChange={(e) => setEditForm({ ...editForm, x_notes: e.target.value })}
                      className="ps-input w-full text-sm"
                      placeholder="Admin notes..."
                    />
                  </div>
                </div>
              </div>
            );
          })()}

          <div className="border rounded-xl overflow-x-auto" style={{ background: "var(--ps-bg-surface)", borderColor: "var(--ps-border)" }}>
            <table className="w-full text-sm min-w-[780px]">
              <thead className="border-b" style={{ background: "var(--ps-bg-elevated)", borderColor: "var(--ps-border)" }}>
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-[var(--ps-text-secondary)]">GitHub</th>
                  <th className="text-left px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Name</th>
                  <th className="text-left px-4 py-3 font-medium text-[var(--ps-text-secondary)]">X Handle</th>
                  <th className="text-left px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Followers</th>
                  <th className="text-left px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Posts</th>
                  <th className="text-left px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Tags</th>
                  <th className="text-left px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Active</th>
                  <th className="text-right px-4 py-3 font-medium text-[var(--ps-text-secondary)]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {masters.map((m) => {
                  const tags = (() => {
                    try { const p = JSON.parse(m.tags || "[]"); return Array.isArray(p) ? p : []; }
                    catch { return []; }
                  })();
                  return (
                    <tr
                      key={m.id}
                      className="border-b last:border-b-0 transition-colors hover:bg-[var(--hover-surface)]"
                      style={{
                        borderColor: "var(--ps-border)",
                        background: editingId === m.id ? "var(--hover-surface)" : undefined,
                      }}
                    >
                      <td className="px-4 py-3 font-medium text-[var(--ps-text-primary)]">{m.github}</td>
                      <td className="px-4 py-3 text-[var(--ps-text-primary)]">{m.name}</td>
                      <td className="px-4 py-3 text-[var(--ps-text-secondary)]">
                        {m.x_handle ? (
                          <a href={`https://x.com/${m.x_handle}`} target="_blank" rel="noopener noreferrer" className="text-[var(--ps-neon-cyan)] hover:underline">
                            @{m.x_handle}
                          </a>
                        ) : "-"}
                      </td>
                      <td className="px-4 py-3 text-[var(--ps-text-secondary)]">{m.x_followers?.toLocaleString() || "0"}</td>
                      <td className="px-4 py-3 text-[var(--ps-text-secondary)]">{m.x_posts_count?.toLocaleString() || "0"}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {tags.slice(0, 3).map((tag: string) => (
                            <span key={tag} className="px-1.5 py-0.5 text-[10px] rounded border" style={{ background: "var(--ps-bg-elevated)", color: "var(--ps-text-secondary)", borderColor: "var(--ps-border)" }}>
                              {tag}
                            </span>
                          ))}
                          {tags.length > 3 && (
                            <span className="text-[10px] text-[var(--ps-text-muted)]">+{tags.length - 3}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 text-xs rounded-full ${m.is_active ? "bg-emerald-500/10 text-[var(--ps-neon-green)]" : "bg-rose-500/10 text-[var(--ps-neon-pink)]"}`}>
                          {m.is_active ? "Yes" : "No"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => editingId === m.id ? setEditingId(null) : startEdit(m)}
                          className={`text-xs cursor-pointer hover:underline ${editingId === m.id ? "text-[var(--ps-neon-amber)]" : "text-[var(--ps-neon-cyan)]"}`}
                        >
                          {editingId === m.id ? "Editing..." : "Edit"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(m.id, m.github)}
                          className="text-xs text-[var(--ps-neon-pink)] hover:underline cursor-pointer"
                        >
                          Deactivate
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
