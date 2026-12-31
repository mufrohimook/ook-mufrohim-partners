"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
type Media = { path: string; url: string; display_name: string; alt_text: string; created_at: string };

export function MediaPanel() {
  const [items, setItems] = useState<Media[]>([]);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 12;
  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/media", { cache: "no-store" });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Media belum dapat dimuat. Pastikan konfigurasi media aktif.");
      setItems(result as Media[]);
    } catch (error) { setLoadError(error instanceof Error ? error.message : "Koneksi media gagal."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => {
    let active = true;
    fetch("/api/admin/media", { cache: "no-store" }).then(async (response) => {
      const result = await response.json().catch(() => ({}));
      if (!active) return;
      if (!response.ok) setLoadError(result.message || "Media belum dapat dimuat.");
      else setItems(result as Media[]);
    }).catch(() => { if (active) setLoadError("Koneksi media gagal."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const filtered = items.filter((item) => `${item.display_name} ${item.alt_text} ${item.path}`.toLowerCase().includes(search.trim().toLowerCase()));
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  async function upload(file: File) {
    setBusy(true); setNotice("");
    try {
      const form = new FormData(); form.set("file", file);
      const response = await fetch("/api/admin/upload", { method: "POST", body: form });
      const result = await response.json().catch(() => ({})) as { message?: string };
      setNotice(response.ok ? "Berkas berhasil diunggah." : result.message || "Unggahan gagal.");
      if (response.ok) await refresh();
    } catch { setNotice("Koneksi unggah terputus."); }
    finally { setBusy(false); }
  }
  async function save(item: Media) {
    const response = await fetch("/api/admin/media", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ path: item.path, display_name: item.display_name, alt_text: item.alt_text }) });
    const result = await response.json().catch(() => ({})) as { message?: string };
    setNotice(response.ok ? "Nama dan alt text media tersimpan." : result.message || "Perubahan gagal disimpan.");
    if (response.ok) await refresh();
  }
  async function remove(item: Media) {
    if (!window.confirm(`Hapus “${item.display_name}”? Sistem akan menolak jika berkas masih dipakai.`)) return;
    const response = await fetch(`/api/admin/media?path=${encodeURIComponent(item.path)}`, { method: "DELETE" });
    const result = await response.json().catch(() => ({})) as { message?: string };
    setNotice(response.ok ? "Media dihapus." : result.message || "Penghapusan gagal.");
    await refresh();
  }
  return <section className="admin-workspace"><div className="admin-main-heading"><div><p className="eyebrow">PANEL ADMIN</p><h1>Media</h1></div><label className="button">{busy ? "Mengunggah…" : "Unggah media"}<input hidden type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(event) => { const file = event.target.files?.[0]; if (file) void upload(file); event.currentTarget.value = ""; }} /></label></div>{notice && <p className="status-message" role="status">{notice}</p>}<label className="admin-workspace-search">Cari media<input className="input" type="search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Nama, alt text, atau nama file" /></label>{loading ? <p className="admin-loading" role="status" aria-live="polite">Memuat media…</p> : loadError ? <div className="admin-load-error" role="alert"><p>{loadError}</p><button className="button button--outline button--small" type="button" onClick={() => void refresh()}>Coba lagi</button></div> : filtered.length ? <div className="media-grid">{filtered.slice((page - 1) * pageSize, page * pageSize).map((item) => <article className="admin-card media-card" key={item.path}><div className="media-preview"><Image src={item.url} alt={item.alt_text} fill sizes="(max-width: 700px) 100vw, 30vw" unoptimized /></div><label className="form-field">Nama tampilan<input className="input" value={item.display_name} onChange={(event) => setItems((current) => current.map((entry) => entry.path === item.path ? { ...entry, display_name: event.target.value } : entry))} /></label><label className="form-field">Alt text<input className="input" value={item.alt_text} onChange={(event) => setItems((current) => current.map((entry) => entry.path === item.path ? { ...entry, alt_text: event.target.value } : entry))} /></label><div className="admin-workspace-actions"><button className="text-link" type="button" onClick={() => void save(item)}>Simpan</button><button className="text-link" type="button" onClick={() => void remove(item)}>Hapus</button></div></article>)}</div> : <div className="admin-card admin-workspace-empty">{items.length ? "Tidak ada media yang cocok." : "Belum ada media. Unggah JPG, PNG, atau WebP hingga 2 MB."}</div>}{!loading && !loadError && filtered.length > pageSize && <nav className="admin-workspace-pagination" aria-label="Paginasi media"><button className="button button--outline button--small" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Sebelumnya</button><span>Halaman {page} dari {pageCount}</span><button className="button button--outline button--small" disabled={page >= pageCount} onClick={() => setPage((value) => value + 1)}>Berikutnya</button></nav>}</section>;
}
