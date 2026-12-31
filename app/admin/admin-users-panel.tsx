"use client";

import { useEffect, useState } from "react";
type AdminUser = { id: string; email: string; role: string };
export function AdminUsersPanel() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [email, setEmail] = useState("");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [page, setPage] = useState(1);
  async function refresh() {
    const response = await fetch("/api/admin/admins", { cache: "no-store" });
    if (!response.ok) { setNotice("Daftar admin belum dapat dimuat. Periksa konfigurasi server admin."); return; }
    setUsers(await response.json() as AdminUser[]);
  }
  useEffect(() => {
    let active = true;
    fetch("/api/admin/admins", { cache: "no-store" }).then(async (response) => {
      if (!active) return;
      if (!response.ok) { setNotice("Daftar admin belum dapat dimuat. Periksa konfigurasi server admin."); return; }
      setUsers(await response.json() as AdminUser[]);
    }).catch(() => { if (active) setNotice("Koneksi daftar admin gagal."); });
    return () => { active = false; };
  }, []);
  const filtered = users.filter((user) => user.email.toLowerCase().includes(search.trim().toLowerCase()));
  const pageCount = Math.max(1, Math.ceil(filtered.length / 8));
  async function invite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setNotice("");
    const response = await fetch("/api/admin/admins", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
    const result = await response.json().catch(() => ({})) as { message?: string };
    setNotice(result.message || (response.ok ? "Undangan dikirim." : "Undangan gagal."));
    if (response.ok) { setEmail(""); await refresh(); }
    setBusy(false);
  }
  async function remove(user: AdminUser) {
    if (!window.confirm(`Hapus akses admin ${user.email}? Admin terakhir tidak dapat dihapus.`)) return;
    const response = await fetch(`/api/admin/admins?id=${encodeURIComponent(user.id)}`, { method: "DELETE" });
    const result = await response.json().catch(() => ({})) as { message?: string };
    setNotice(result.message || (response.ok ? "Akses admin dihapus." : "Penghapusan gagal.")); await refresh();
  }
  return <section className="admin-card admin-users-panel"><h2>Akses admin</h2><p>Undangan memberi akses admin hanya setelah email dikonfirmasi. Admin terakhir tidak dapat dihapus.</p><form className="admin-invite-form" onSubmit={(event) => void invite(event)}><label className="form-field">Undang melalui email<input className="input" type="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} /></label><button className="button" disabled={busy}>{busy ? "Mengirim…" : "Kirim undangan"}</button></form>{notice && <p className="status-message" role="status">{notice}</p>}<label className="admin-workspace-search">Cari admin<input className="input" type="search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} /></label><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Email</th><th>Peran</th><th>Tindakan</th></tr></thead><tbody>{filtered.slice((page - 1) * 8, page * 8).map((user) => <tr key={user.id}><td>{user.email}</td><td>{user.role}</td><td><button className="text-link" type="button" onClick={() => void remove(user)}>Hapus akses</button></td></tr>)}</tbody></table></div>{!filtered.length && <p>Belum ada admin yang cocok.</p>}{pageCount > 1 && <nav className="admin-workspace-pagination" aria-label="Paginasi admin"><button className="button button--outline button--small" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Sebelumnya</button><span>Halaman {page} dari {pageCount}</span><button className="button button--outline button--small" disabled={page >= pageCount} onClick={() => setPage((value) => value + 1)}>Berikutnya</button></nav>}</section>;
}
