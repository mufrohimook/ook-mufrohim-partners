"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { MarkdownEditor } from "@/components/markdown-editor";
import { WorkspacePanel } from "./workspace-panel";
import { DashboardPanel } from "./dashboard-panel";
import { MediaPanel } from "./media-panel";
import type { Insight, InsightStatus, SiteStat } from "@/lib/types";
import { slugFromTitle } from "@/lib/validation";

type AdminData = { insights: Insight[]; stats: SiteStat[] };
type AdminMenuId = "dashboard" | "team" | "experience" | "insights" | "webinar" | "messages" | "media" | "seo" | "settings";

const adminMenuGroups: { label?: string; items: { id: AdminMenuId; label: string }[] }[] = [
  { items: [
    { id: "dashboard", label: "Dashboard" },
    { id: "team", label: "Tim Profesional" },
    { id: "experience", label: "Pengalaman Terpilih" },
    { id: "insights", label: "Insights" },
    { id: "webinar", label: "Webinar" },
  ] },
  { label: "KOMUNIKASI", items: [{ id: "messages", label: "Pesan Konsultasi" }] },
  { label: "ASET & VISIBILITAS", items: [
    { id: "media", label: "Media" },
    { id: "seo", label: "SEO Website" },
  ] },
  { label: "SISTEM", items: [{ id: "settings", label: "Pengaturan" }] },
];

function insightFormIssues(form: HTMLFormElement, status: InsightStatus) {
  const values = new FormData(form);
  const text = (name: string) => {
    const value = values.get(name);
    return typeof value === "string" ? value.trim() : "";
  };
  const issues: string[] = [];
  if (text("title").length < 8) issues.push("Judul minimal 8 karakter");
  if (text("slug").length < 3 || text("slug").length > 100 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(text("slug"))) issues.push("Slug harus 3–100 karakter, huruf kecil, dan tanda hubung");
  if (text("summary").length < 20) issues.push("Ringkasan minimal 20 karakter");
  if (text("category").length < 2) issues.push("Kategori minimal 2 karakter");
  if (status === "published" && !text("author")) issues.push("Nama penulis wajib untuk artikel publik");
  if (text("content_markdown").length < 40) issues.push("Isi artikel minimal 40 karakter");
  const cover = text("cover_image");
  if (cover) {
    try { new URL(cover); if (cover.length > 2000) issues.push("URL gambar sampul terlalu panjang"); } catch { issues.push("Gambar sampul belum selesai diunggah"); }
  }
  return issues;
}

export function InsightEditor({ email }: { email: string }) {
  const router = useRouter();
  const [data, setData] = useState<AdminData>({ insights: [], stats: [] });
  const [selected, setSelected] = useState<Insight | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [tab, setTab] = useState<"insights" | "stats">("insights");
  const [activeMenu, setActiveMenu] = useState<AdminMenuId>("insights");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [insightStatus, setInsightStatus] = useState<InsightStatus>("draft");
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState("");
  const [newMessageCount, setNewMessageCount] = useState<number | null>(null);
  const activeMenuLabel = adminMenuGroups.flatMap((group) => group.items).find((item) => item.id === activeMenu)?.label || "Insights";

  useEffect(() => {
    if (!sidebarOpen) return;
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSidebarOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [sidebarOpen]);

  const refresh = useCallback(async () => {
    try {
      const [insightResponse, statResponse] = await Promise.all([fetch("/api/admin/insights", { cache: "no-store" }), fetch("/api/admin/stats", { cache: "no-store" })]);
      if (!insightResponse.ok || !statResponse.ok) throw new Error("Data Insights belum dapat dimuat.");
      const [insights, stats] = await Promise.all([insightResponse.json(), statResponse.json()]) as [Insight[], SiteStat[]];
      setData({ insights, stats });
    } catch (error) {
      setDataError(error instanceof Error ? error.message : "Koneksi data Insights gagal.");
    } finally { setDataLoading(false); }
  }, []);
  useEffect(() => {
    let active = true;
    Promise.all([fetch("/api/admin/insights", { cache: "no-store" }), fetch("/api/admin/stats", { cache: "no-store" })])
      .then(async ([insightResponse, statResponse]) => {
        if (!insightResponse.ok || !statResponse.ok) throw new Error("Data Insights belum dapat dimuat.");
        const [insights, stats] = await Promise.all([insightResponse.json(), statResponse.json()]) as [Insight[], SiteStat[]];
        if (active) setData({ insights, stats });
      }).catch((error: unknown) => { if (active) setDataError(error instanceof Error ? error.message : "Koneksi data Insights gagal."); })
      .finally(() => { if (active) setDataLoading(false); });
    return () => { active = false; };
  }, []);
  const refreshNewMessageCount = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/dashboard", { cache: "no-store" });
      if (!response.ok) return;
      const result = await response.json() as { counts?: { newMessages?: number } };
      if (typeof result.counts?.newMessages === "number") setNewMessageCount(result.counts.newMessages);
    } catch { /* Keep the badge hidden when its count is unavailable. */ }
  }, []);
  useEffect(() => {
    let active = true;
    fetch("/api/admin/dashboard", { cache: "no-store" }).then(async (response) => {
      if (!response.ok) return;
      const result = await response.json() as { counts?: { newMessages?: number } };
      if (active && typeof result.counts?.newMessages === "number") setNewMessageCount(result.counts.newMessages);
    }).catch(() => undefined);
    return () => { active = false; };
  }, [activeMenu]);

  async function saveInsight(form: HTMLFormElement) {
    setBusy(true); setMessage("");
    try {
      const payload = Object.fromEntries(new FormData(form).entries());
      const status = payload.status === "published" ? "published" : "draft";
      const enteredDate = payload.published_at ? new Date(String(payload.published_at)) : null;
      const publishedAt = status === "draft" ? null : enteredDate && !Number.isNaN(enteredDate.getTime()) ? enteredDate.toISOString() : new Date().toISOString();
      const input = { ...payload, published_at: publishedAt, status, cover_image: payload.cover_image ? String(payload.cover_image) : null, meta_title: payload.meta_title ? String(payload.meta_title) : null, meta_description: payload.meta_description ? String(payload.meta_description) : null };
      const response = await fetch(selected ? `/api/admin/insights/${selected.id}` : "/api/admin/insights", { method: selected ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) });
      const result = await response.json().catch(() => ({})) as { message?: string };
      if (!response.ok) {
        setMessage(result.message || "Insight belum tersimpan. Periksa kolom wajib dan coba lagi.");
        return;
      }
      setMessage(status === "published" ? "Insight berhasil diterbitkan." : "Draf insight berhasil disimpan.");
      form.reset();
      setSelected(null);
      setInsightStatus("draft");
      await refresh();
      router.refresh();
    } catch {
      setMessage("Koneksi ke server terputus. Periksa daftar Insight sebelum mengirim ulang.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteInsight(id: string) {
    if (!window.confirm("Hapus insight ini? Tindakan ini tidak dapat dibatalkan.")) return;
    const response = await fetch(`/api/admin/insights/${id}`, { method: "DELETE" });
    setMessage(response.ok ? "Insight dihapus." : "Insight belum dapat dihapus.");
    await refresh();
  }

  async function saveStat(form: HTMLFormElement, id?: string) {
    setBusy(true); setMessage("");
    const formData = new FormData(form);
    const payload = { label: formData.get("label"), value: formData.get("value"), sort_order: Number(formData.get("sort_order") || 0), is_public: formData.get("is_public") === "on" };
    const response = await fetch(id ? `/api/admin/stats/${id}` : "/api/admin/stats", { method: id ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const result = await response.json() as { message?: string };
    setMessage(result.message || (response.ok ? "Statistik disimpan." : "Statistik belum dapat disimpan."));
    setBusy(false);
    if (response.ok) await refresh();
  }

  async function updateStat(stat: SiteStat) {
    const label = document.getElementById(`stat-label-${stat.id}`) as HTMLInputElement | null;
    const value = document.getElementById(`stat-value-${stat.id}`) as HTMLInputElement | null;
    const isPublic = document.getElementById(`stat-public-${stat.id}`) as HTMLInputElement | null;
    if (!label || !value || !isPublic) return;
    setBusy(true);
    const response = await fetch(`/api/admin/stats/${stat.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ label: label.value, value: value.value, is_public: isPublic.checked, sort_order: stat.sort_order }) });
    const result = await response.json() as { message?: string };
    setMessage(result.message || (response.ok ? "Statistik disimpan." : "Simpan gagal."));
    setBusy(false);
    await refresh();
  }

  return <div className="admin-layout">
    {sidebarOpen && <button type="button" className="admin-sidebar-backdrop" aria-label="Tutup menu admin" onClick={() => setSidebarOpen(false)} />}
    <aside id="admin-sidebar" className="admin-sidebar" data-open={sidebarOpen} aria-label="Sidebar admin">
      <div className="admin-brand">
        <span className="admin-brand-mark"><Image className="admin-brand-logo" src="/omp-logo-transparent.png" alt="Logo OM&P" width={2172} height={724} sizes="104px" priority /></span>
        <button type="button" className="admin-sidebar-close" aria-label="Tutup menu" onClick={() => setSidebarOpen(false)}><X size={20} /></button>
      </div>
      <a className="admin-site-link" href="/" target="_blank" rel="noreferrer">Lihat Website <span aria-hidden="true">↗</span></a>
      <nav className="admin-nav" aria-label="Navigasi admin">
        {adminMenuGroups.map((group, groupIndex) => (
          <div className="admin-nav-section" key={group.label || "utama"}>
            {group.label && <p className="admin-nav-label">{group.label}</p>}
            <div className="admin-nav-group">
              {group.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={activeMenu === item.id ? "is-active" : ""}
                  onClick={() => { setActiveMenu(item.id); setSidebarOpen(false); }}
                  aria-current={activeMenu === item.id ? "page" : undefined}
                >
                  <span>{item.label}</span>{item.id === "messages" && newMessageCount !== null && newMessageCount > 0 && <span className="admin-nav-badge" aria-label={`${newMessageCount} pesan baru`}>{newMessageCount > 99 ? "99+" : newMessageCount}</span>}
                </button>
              ))}
            </div>
            {groupIndex === 0 && <span className="admin-nav-divider" aria-hidden="true" />}
          </div>
        ))}
      </nav>
      <div className="admin-account"><strong>{email}</strong><span>ADMIN</span><button type="button" onClick={() => { void fetch("/api/auth/logout", { method: "POST" }).then(() => router.replace("/admin/login")); }}>Keluar</button></div>
    </aside>
    <main className="admin-main">
      <div className="admin-mobile-bar">
        <button type="button" className="admin-menu-toggle" aria-label="Buka menu admin" aria-controls="admin-sidebar" aria-expanded={sidebarOpen} onClick={() => setSidebarOpen(true)}><Menu size={21} /></button>
        <span>{activeMenuLabel}</span>
      </div>
      {activeMenu === "insights" ? <>
      <div className="admin-main-heading"><div><p className="eyebrow">PENGELOLAAN KONTEN</p><h2>{tab === "insights" ? "Insights" : "Pengaturan situs"}</h2></div><button className="button" onClick={() => { if (tab === "insights") { setSelected(null); setInsightStatus("draft"); } else { document.getElementById("new-stat-form")?.scrollIntoView({ behavior: "smooth", block: "center" }); } }}>{tab === "insights" ? "Insight baru" : "Tambah statistik"}</button></div>
      <div className="filter-bar admin-tabs" aria-label="Panel admin"><button type="button" aria-pressed={tab === "insights"} className={`button button--small${tab === "insights" ? "" : " button--outline"}`} onClick={() => setTab("insights")}>Insight ({dataLoading ? "…" : data.insights.length})</button><button type="button" aria-pressed={tab === "stats"} className={`button button--small${tab === "stats" ? "" : " button--outline"}`} onClick={() => setTab("stats")}>Statistik ({dataLoading ? "…" : data.stats.length})</button></div>
      {message && <p className="status-message" role="status">{message}</p>}
      {dataLoading ? <p className="admin-loading" role="status" aria-live="polite">Memuat Insights…</p> : dataError ? <div className="admin-load-error" role="alert"><p>{dataError}</p><button className="button button--outline button--small" type="button" onClick={() => { setDataLoading(true); setDataError(""); void refresh(); }}>Coba lagi</button></div> : tab === "insights" ? <div className="detail-grid admin-content-grid admin-content-grid--insights">
        <div style={{ overflowX: "auto" }}><table className="admin-table"><thead><tr><th>Judul</th><th>Status</th><th>Tindakan</th></tr></thead><tbody>{data.insights.map((post) => <tr key={post.id}><td>{post.title}<br /><small>{post.slug}</small></td><td>{post.status}</td><td><button className="text-link" onClick={() => { setSelected(post); setInsightStatus(post.status); document.getElementById("insight-form")?.scrollIntoView({ behavior: "smooth" }); }}>Edit</button> {post.status === "published" && <a className="text-link" href={`/insight/${post.slug}`} target="_blank" rel="noreferrer">Lihat</a>} <button className="text-link" onClick={() => void deleteInsight(post.id)}>Hapus</button></td></tr>)}</tbody></table></div>
      <form key={selected?.id || "new"} id="insight-form" className="admin-card" style={{ width: "100%", padding: 22 }} noValidate onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const issues = insightFormIssues(form, insightStatus);
        if (issues.length) {
          setMessage(`${insightStatus === "published" ? "Belum bisa diterbitkan" : "Belum bisa disimpan"}: ${issues.join("; ")}.`);
          return;
        }
        void saveInsight(form);
      }}>
          <h2 style={{ marginTop: 0, font: "400 27px var(--serif)" }}>{selected ? "Edit insight" : "Insight baru"}</h2>
          <div className="form-grid">
            <label className="form-field form-field--full">Judul<input className="input" name="title" required minLength={8} maxLength={180} defaultValue={selected?.title || ""} onChange={(event) => { if (!selected) { const slug = document.getElementById("post-slug") as HTMLInputElement | null; if (slug) slug.value = slugFromTitle(event.target.value); } }} /></label>
            <label className="form-field form-field--full">Slug<input id="post-slug" className="input" name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" defaultValue={selected?.slug || ""} /></label>
            <label className="form-field form-field--full">Ringkasan<textarea className="textarea" name="summary" required minLength={20} maxLength={320} defaultValue={selected?.summary || ""} /></label>
            <label className="form-field">Kategori<input className="input" name="category" required maxLength={80} defaultValue={selected?.category || "Hukum"} /></label>
            <label className="form-field">Penulis<input className="input" name="author" required={insightStatus === "published"} maxLength={120} defaultValue={selected?.author || ""} /><span className="form-note">Wajib diisi jika status Published.</span></label>
            <label className="form-field form-field--full">Gambar sampul<input className="input" type="file" accept="image/jpeg,image/png,image/webp" onChange={async (event) => {
              const input = event.currentTarget;
              const file = input.files?.[0];
              if (!file) return;
              if (file.size > 2 * 1024 * 1024) { setMessage("Ukuran gambar maksimal 2 MB."); input.value = ""; return; }
              setUploading(true); setMessage("");
              try {
                const form = new FormData();
                form.set("file", file);
                const response = await fetch("/api/admin/upload", { method: "POST", body: form });
                const result = await response.json().catch(() => ({})) as { url?: string; message?: string };
                if (!response.ok || !result.url) { setMessage(result.message || "Unggah gagal. Coba JPG, PNG, atau WebP hingga 2 MB."); return; }
                const cover = document.getElementById("cover-url") as HTMLInputElement | null;
                if (cover) cover.value = result.url;
                setMessage("Gambar berhasil diunggah. Lengkapi kolom wajib, lalu terbitkan artikel.");
              } catch {
                setMessage("Koneksi unggah terputus. Periksa koneksi lalu pilih gambar kembali.");
              } finally {
                setUploading(false);
              }
            }} /><input id="cover-url" name="cover_image" type="hidden" defaultValue={selected?.cover_image || ""} /><span className="form-note">JPG, PNG, atau WebP; maksimal 2 MB. Setelah pesan berhasil, gambar tersimpan dan tinggal terbitkan artikelnya.</span></label>
            <label className="form-field">Status<select className="select" name="status" value={insightStatus} onChange={(event) => setInsightStatus(event.target.value as InsightStatus)}><option value="draft">Draft — belum tampil di publik</option><option value="published">Published — tampil di publik</option></select><span className="form-note">Untuk menerbitkan, isi nama penulis. Jika tanggal terbit kosong, artikel diterbitkan sekarang.</span></label>
            <label className="form-field">Tanggal terbit<input className="input" type="datetime-local" name="published_at" defaultValue={selected?.published_at ? new Date(selected.published_at).toISOString().slice(0,16) : ""} /></label>
            <label className="form-field form-field--full">Meta title<input className="input" name="meta_title" maxLength={70} defaultValue={selected?.meta_title || ""} /></label>
            <label className="form-field form-field--full">Meta description<textarea className="textarea" name="meta_description" maxLength={160} defaultValue={selected?.meta_description || ""} /></label>
            <div className="form-field form-field--full"><MarkdownEditor key={selected?.id || "new"} initialValue={selected?.content_markdown || ""} /></div>
            <button className="button form-field--full" disabled={busy || uploading}>{uploading ? "Mengunggah gambar…" : busy ? "Menyimpan…" : insightStatus === "published" ? "Simpan dan Terbitkan" : "Simpan Draf"}</button>
          </div>
        </form>
      </div> : <section className="admin-settings"><p>Angka hanya tampil di website setelah ditinjau dan ditandai publik.</p><div className="detail-grid admin-content-grid admin-content-grid--stats"><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Label</th><th>Nilai</th><th>Publik</th><th /></tr></thead><tbody>{data.stats.map((stat) => <tr key={stat.id}><td><input className="input" defaultValue={stat.label} id={`stat-label-${stat.id}`} /></td><td><input className="input" defaultValue={stat.value} id={`stat-value-${stat.id}`} /></td><td><input type="checkbox" defaultChecked={stat.is_public} id={`stat-public-${stat.id}`} /></td><td><button className="text-link" onClick={() => void updateStat(stat)}>Simpan</button> <button className="text-link" onClick={async () => { if (!window.confirm("Hapus data statistik ini?")) return; await fetch(`/api/admin/stats/${stat.id}`, { method: "DELETE" }); await refresh(); }}>Hapus</button></td></tr>)}</tbody></table></div><form id="new-stat-form" className="admin-card" style={{ width: "100%", padding: 22 }} onSubmit={(event) => { event.preventDefault(); void saveStat(event.currentTarget); }}><h2 style={{ marginTop: 0, font: "400 25px var(--serif)" }}>Tambah statistik</h2><label className="form-field">Label<input className="input" name="label" required maxLength={80} /></label><label className="form-field">Nilai<input className="input" name="value" required maxLength={30} /></label><label className="form-field">Urutan<input className="input" type="number" name="sort_order" min="0" defaultValue="0" /></label><label className="form-field" style={{ display: "flex", alignItems: "center" }}><input type="checkbox" name="is_public" /> Tampilkan di website</label><button className="button" disabled={busy}>Simpan statistik</button></form></div></section>}
      </> : activeMenu === "dashboard" ? <DashboardPanel onOpenMessages={() => setActiveMenu("messages")} /> : activeMenu === "media" ? <MediaPanel /> : activeMenu === "team" || activeMenu === "experience" || activeMenu === "webinar" || activeMenu === "messages" || activeMenu === "seo" || activeMenu === "settings" ? <WorkspacePanel key={activeMenu} kind={activeMenu} onMessagesChanged={refreshNewMessageCount} /> : <section className="admin-coming-soon"><p className="eyebrow">PANEL ADMIN</p><h1>{activeMenuLabel}</h1><p>Segera hadir</p></section>}
    </main>
  </div>;
}
