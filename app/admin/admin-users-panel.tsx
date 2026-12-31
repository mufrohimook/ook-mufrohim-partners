"use client";

import { useCallback, useEffect, useState } from "react";
type AdminUser = { id: string; email: string; role: "admin" | "editor" };

export function AdminUsersPanel() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [email, setEmail] = useState("");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [page, setPage] = useState(1);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/admins", { cache: "no-store" });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Daftar akses belum dapat dimuat.");
      setUsers(result as AdminUser[]);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Koneksi daftar admin gagal.");
    } finally {
      setLoading(false);
    }
  }, []);
  function retry() { setLoading(true); setLoadError(""); void refresh(); }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/admins", { cache: "no-store" }).then(async (response) => {
      const result = await response.json().catch(() => ({}));
      if (!active) return;
      if (!response.ok) setLoadError(result.message || "Daftar akses belum dapat dimuat.");
      else setUsers(result as AdminUser[]);
    }).catch(() => { if (active) setLoadError("Koneksi daftar admin gagal."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const filtered = users.filter((user) => user.email.toLowerCase().includes(search.trim().toLowerCase()));
  const pageCount = Math.max(1, Math.ceil(filtered.length / 8));

  async function invite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setNotice("");
    try {
      const response = await fetch("/api/admin/admins", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      const result = await response.json().catch(() => ({})) as { message?: string };
      setNotice(result.message || (response.ok ? "Undangan dikirim." : "Undangan gagal."));
      if (response.ok) { setEmail(""); await refresh(); }
    } catch { setNotice("Koneksi undangan terputus. Coba lagi."); }
    finally { setBusy(false); }
  }

  async function remove(user: AdminUser) {
    if (!window.confirm(`Hapus akun ${user.email}? Admin terakhir tidak dapat dihapus.`)) return;
    setBusy(true); setNotice("");
    try {
      const response = await fetch(`/api/admin/admins?id=${encodeURIComponent(user.id)}`, { method: "DELETE" });
      const result = await response.json().catch(() => ({})) as { message?: string };
      setNotice(result.message || (response.ok ? "Akun dan aksesnya dihapus." : "Penghapusan gagal."));
      if (response.ok) await refresh();
    } catch { setNotice("Koneksi penghapusan terputus."); }
    finally { setBusy(false); }
  }

  return <section className="admin-card admin-users-panel">
    <h2>Akses admin</h2>
    <p>Admin terakhir tidak dapat dihapus atau diturunkan perannya.</p>
    <form className="admin-invite-form" onSubmit={(event) => void invite(event)}>
      <label className="form-field">Undang melalui email<input className="input" type="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} /></label>
      <button className="button" disabled={busy}>{busy ? "Memproses…" : "Kirim undangan"}</button>
    </form>
    {notice && <p className="status-message" role="status">{notice}</p>}
    <label className="admin-workspace-search">Cari akun<input className="input" type="search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} /></label>
    {loading ? <p className="admin-loading" role="status" aria-live="polite">Memuat daftar akses…</p> : loadError ? <div className="admin-load-error" role="alert"><p>{loadError}</p><button className="button button--outline button--small" type="button" onClick={retry}>Coba lagi</button></div> : <>
      {filtered.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Email</th><th>Peran</th><th>Tindakan</th></tr></thead><tbody>{filtered.slice((page - 1) * 8, page * 8).map((user) => <tr key={user.id}><td>{user.email || "Email belum tersedia"}</td><td>{user.role}</td><td><button className="text-link" type="button" disabled={busy} onClick={() => void remove(user)}>Hapus akses</button></td></tr>)}</tbody></table></div> : <p className="admin-workspace-empty">Belum ada admin yang cocok.</p>}
      {pageCount > 1 && <nav className="admin-workspace-pagination" aria-label="Paginasi admin"><button className="button button--outline button--small" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Sebelumnya</button><span>Halaman {page} dari {pageCount}</span><button className="button button--outline button--small" disabled={page >= pageCount} onClick={() => setPage((value) => value + 1)}>Berikutnya</button></nav>}
    </>}
  </section>;
}
