"use client";

import { useEffect, useState } from "react";
import { AdminUsersPanel } from "./admin-users-panel";

type WorkspaceKind = "team" | "experience" | "webinar" | "messages" | "seo" | "settings";
type Entry = Record<string, string | number | null> & { id?: string };
const definitions: Record<WorkspaceKind, { title: string; fields: { key: string; label: string; type?: "area" | "select" | "number" | "datetime"; options?: string[] }[] }> = {
  team: { title: "Tim Profesional", fields: [{ key: "full_name", label: "Nama" }, { key: "slug", label: "Slug" }, { key: "title", label: "Jabatan" }, { key: "expertise", label: "Keahlian", type: "area" }, { key: "bio", label: "Biografi", type: "area" }, { key: "education", label: "Pendidikan", type: "area" }, { key: "image_url", label: "URL foto" }, { key: "sort_order", label: "Urutan", type: "number" }, { key: "status", label: "Status", type: "select", options: ["draft", "published"] }] },
  experience: { title: "Pengalaman Terpilih", fields: [{ key: "title", label: "Judul" }, { key: "slug", label: "Slug" }, { key: "legal_area", label: "Bidang hukum" }, { key: "year", label: "Tahun", type: "number" }, { key: "description", label: "Deskripsi", type: "area" }, { key: "sort_order", label: "Urutan", type: "number" }, { key: "status", label: "Status", type: "select", options: ["draft", "published"] }] },
  webinar: { title: "Webinar", fields: [{ key: "title", label: "Judul" }, { key: "slug", label: "Slug" }, { key: "starts_at", label: "Jadwal", type: "datetime" }, { key: "speaker", label: "Pembicara" }, { key: "poster_url", label: "URL poster" }, { key: "registration_url", label: "Link pendaftaran" }, { key: "sort_order", label: "Urutan", type: "number" }, { key: "status", label: "Status", type: "select", options: ["draft", "published"] }] },
  messages: { title: "Pesan Konsultasi", fields: [{ key: "status", label: "Status", type: "select", options: ["new", "in_progress", "closed"] }, { key: "internal_note", label: "Catatan internal", type: "area" }] },
  seo: { title: "SEO Website", fields: [{ key: "page_key", label: "Halaman" }, { key: "title", label: "Meta title" }, { key: "description", label: "Meta description", type: "area" }, { key: "canonical_path", label: "Canonical path" }, { key: "og_image", label: "Open Graph image URL" }] },
  settings: { title: "Pengaturan", fields: [{ key: "setting_key", label: "Nama pengaturan" }, { key: "setting_value", label: "Nilai", type: "area" }] },
};

function entryLabel(kind: WorkspaceKind, row: Entry) {
  if (kind === "messages") return `${row.full_name || "Pengunjung"} · ${row.practice_area || "Konsultasi"}`;
  if (kind === "team") return String(row.full_name || "Profesional baru");
  if (kind === "experience" || kind === "webinar") return String(row.title || "Konten baru");
  if (kind === "seo") return String(row.page_key || "Halaman");
  return String(row.setting_key || "Pengaturan");
}
function fieldValue(key: string, value: Entry[string] | undefined) {
  if (key === "starts_at" && value) {
    const date = new Date(String(value));
    return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 16);
  }
  return String(value ?? "");
}

export function WorkspacePanel({ kind }: { kind: WorkspaceKind }) {
  const [rows, setRows] = useState<Entry[]>([]);
  const [editing, setEditing] = useState<Entry | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const definition = definitions[kind];
  const matchingRows = rows.filter((row) => `${entryLabel(kind, row)} ${Object.values(row).join(" ")}`.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()));
  const pageSize = 8;
  const pageCount = Math.max(1, Math.ceil(matchingRows.length / pageSize));
  const visibleRows = matchingRows.slice((page - 1) * pageSize, page * pageSize);
  async function load() {
    const response = await fetch(`/api/admin/workspace/${kind}`, { cache: "no-store" });
    if (!response.ok) { setNotice("Data belum dapat dimuat. Periksa konfigurasi database atau sesi admin."); return; }
    setRows(await response.json() as Entry[]);
    setNotice("");
  }
  useEffect(() => {
    let active = true;
    fetch(`/api/admin/workspace/${kind}`, { cache: "no-store" }).then(async (response) => {
      if (!active) return;
      if (!response.ok) { setNotice("Data belum dapat dimuat. Periksa konfigurasi database atau sesi admin."); return; }
      setRows(await response.json() as Entry[]);
      setNotice("");
    }).catch(() => { if (active) setNotice("Data belum dapat dimuat. Periksa koneksi lalu coba lagi."); });
    return () => { active = false; };
  }, [kind]);
  function begin(row?: Entry) {
    setFormOpen(true);
    setEditing(row ? { ...row } : kind === "seo" || kind === "settings" ? null : { status: kind === "messages" ? "new" : "draft", sort_order: 0 });
    if (row) document.getElementById("workspace-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
    else document.getElementById("workspace-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const payload: Entry = Object.fromEntries(new FormData(form).entries()) as Entry;
    if (payload.sort_order !== undefined) payload.sort_order = Number(payload.sort_order);
    if (payload.year !== undefined && payload.year !== "") payload.year = Number(payload.year);
    if (payload.starts_at) payload.starts_at = new Date(String(payload.starts_at)).toISOString();
    setBusy(true); setNotice("");
    try {
      const url = `/api/admin/workspace/${kind}${editing?.id ? `?id=${encodeURIComponent(editing.id)}` : editing?.page_key ? `?id=${encodeURIComponent(String(editing.page_key))}` : editing?.setting_key ? `?id=${encodeURIComponent(String(editing.setting_key))}` : ""}`;
      const response = await fetch(url, { method: editing?.id || editing?.page_key || editing?.setting_key ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json().catch(() => ({})) as { message?: string };
      if (!response.ok) { setNotice(result.message || "Perubahan belum tersimpan."); return; }
      setNotice("Perubahan tersimpan."); setEditing(null); setFormOpen(false); await load();
    } catch { setNotice("Koneksi terputus. Coba lagi."); }
    finally { setBusy(false); }
  }
  async function remove(row: Entry) {
    if (!row.id || !window.confirm("Hapus item ini? Tindakan ini tidak dapat dibatalkan.")) return;
    const response = await fetch(`/api/admin/workspace/${kind}?id=${encodeURIComponent(row.id)}`, { method: "DELETE" });
    setNotice(response.ok ? "Item dihapus." : "Item belum dapat dihapus."); await load();
  }
  return <section className="admin-workspace">
    <div className="admin-main-heading"><div><p className="eyebrow">PANEL ADMIN</p><h1>{definition.title}</h1></div>{kind !== "messages" && kind !== "seo" && kind !== "settings" && <button className="button" type="button" onClick={() => begin()}>Tambah</button>}</div>
    {notice && <p className="status-message" role="status">{notice}</p>}
    <label className="admin-workspace-search">Cari {definition.title.toLocaleLowerCase()}<input className="input" type="search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Ketik kata kunci…" /></label>
    {visibleRows.length ? <div className="admin-card admin-workspace-list">{visibleRows.map((row) => <article className="admin-workspace-row" key={String(row.id || row.page_key || row.setting_key)}><div><strong>{entryLabel(kind, row)}</strong>{kind === "messages" ? <><p>{row.email as string} · {row.phone as string}</p><p>{row.message as string}</p><small>{row.created_at as string}</small></> : <p>{kind === "seo" ? row.title as string : kind === "settings" ? row.setting_value as string : `${row.status || ""}${row.slug ? ` · ${row.slug}` : ""}`}</p>}</div><div className="admin-workspace-actions">{kind === "messages" ? <button className="text-link" type="button" onClick={() => begin(row)}>Tindak lanjuti</button> : <button className="text-link" type="button" onClick={() => begin(row)}>Edit</button>}{row.id && <button className="text-link" type="button" onClick={() => void remove(row)}>Hapus</button>}</div></article>)}<nav className="admin-workspace-pagination" aria-label="Paginasi"><button className="button button--outline button--small" type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Sebelumnya</button><span>Halaman {page} dari {pageCount}</span><button className="button button--outline button--small" type="button" disabled={page >= pageCount} onClick={() => setPage((value) => value + 1)}>Berikutnya</button></nav></div> : <div className="admin-card admin-workspace-empty">{rows.length ? "Tidak ada data yang cocok dengan pencarian." : "Belum ada data. Konten baru dapat ditambahkan dan diterbitkan dari formulir."}</div>}
    {formOpen && <form key={String(editing?.id || editing?.page_key || editing?.setting_key || "new")} id="workspace-form" className="admin-card admin-workspace-form" onSubmit={(event) => void save(event)}><h2>{kind === "messages" ? "Tindak lanjuti pesan" : editing ? "Edit data" : "Tambah data"}</h2>{kind === "messages" && editing && <div className="admin-message-preview"><strong>{editing.full_name as string}</strong><p>{editing.message as string}</p></div>}<div className="form-grid">{definition.fields.map((field) => <label className="form-field" key={field.key}>{field.label}{field.type === "area" ? <textarea className="textarea" name={field.key} required={field.key !== "internal_note" && field.key !== "og_image" && !(kind === "settings" && field.key === "setting_value" && ["instagram", "linkedin", "facebook"].includes(String(editing?.setting_key)))} defaultValue={fieldValue(field.key, editing?.[field.key])} /> : field.type === "select" ? <select className="select" name={field.key} defaultValue={String(editing?.[field.key] || field.options?.[0])}>{field.options?.map((option) => <option key={option} value={option}>{option === "published" ? "Terbit" : option === "draft" ? "Draf" : option === "new" ? "Baru" : option === "in_progress" ? "Diproses" : option === "closed" ? "Selesai" : option}</option>)}</select> : <input className="input" name={field.key} required={field.key !== "image_url" && field.key !== "og_image" && field.key !== "year"} type={field.type === "number" ? "number" : field.type === "datetime" ? "datetime-local" : "text"} min={field.key === "sort_order" ? 0 : field.key === "year" ? 1900 : undefined} max={field.key === "year" ? 2200 : undefined} readOnly={(kind === "seo" && field.key === "page_key") || (kind === "settings" && field.key === "setting_key")} defaultValue={fieldValue(field.key, editing?.[field.key])} />}</label>)}</div><div className="admin-workspace-actions"><button className="button" disabled={busy}>{busy ? "Menyimpan…" : kind === "team" || kind === "experience" || kind === "webinar" ? editing?.status === "published" ? "Simpan dan terbitkan" : "Simpan draf" : "Simpan perubahan"}</button><button className="button button--outline" type="button" onClick={() => { setEditing(null); setFormOpen(false); }}>Batal</button></div></form>}
    {(kind === "seo" || kind === "settings") && <div className="admin-card admin-workspace-empty">Ubah data melalui tombol Edit pada setiap baris. SEO dipakai untuk metadata halaman publik setelah konfigurasi database diterapkan.</div>}
    {kind === "settings" && <AdminUsersPanel />}
  </section>;
}
