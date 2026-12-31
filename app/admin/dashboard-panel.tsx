"use client";

import { useCallback, useEffect, useState } from "react";

type DashboardData = {
  counts: { newMessages: number; totalMessages: number; publishedInsights: number; draftInsights: number; publishedProfessionals: number; upcomingWebinars: number };
  recentMessages: { id: string; full_name: string; practice_area: string; status: string; created_at: string }[];
};

const statusLabel: Record<string, string> = { new: "Baru", in_progress: "Diproses", closed: "Selesai" };
const formatWib = (value: string) => new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" }).format(new Date(value)) + " WIB";

export function DashboardPanel({ onOpenMessages }: { onOpenMessages: () => void }) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/dashboard", { cache: "no-store" });
      const result = await response.json().catch(() => ({})) as DashboardData & { message?: string };
      if (!response.ok) throw new Error(result.message || "Ringkasan belum dapat dimuat.");
      setData(result);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Koneksi terputus.");
    } finally { setLoading(false); }
  }, []);
  function retry() { setLoading(true); setError(""); void load(); }
  useEffect(() => {
    let active = true;
    fetch("/api/admin/dashboard", { cache: "no-store" }).then(async (response) => {
      const result = await response.json().catch(() => ({})) as DashboardData & { message?: string };
      if (!active) return;
      if (!response.ok) setError(result.message || "Ringkasan belum dapat dimuat.");
      else setData(result);
    }).catch(() => { if (active) setError("Koneksi terputus."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return <section className="admin-workspace"><div className="admin-main-heading"><div><p className="eyebrow">PANEL ADMIN</p><h1>Dashboard</h1></div></div>
    {loading ? <p className="admin-loading" role="status" aria-live="polite">Memuat ringkasan dashboard…</p> : error ? <div className="admin-load-error" role="alert"><p>{error}</p><button className="button button--outline button--small" type="button" onClick={retry}>Coba lagi</button></div> : data && <>
      <div className="admin-dashboard-cards">
        <article className="admin-card"><span>Pesan baru</span><strong>{data.counts.newMessages}</strong></article>
        <article className="admin-card"><span>Total pesan konsultasi</span><strong>{data.counts.totalMessages}</strong></article>
        <article className="admin-card"><span>Insights terbit / draf</span><strong>{data.counts.publishedInsights} / {data.counts.draftInsights}</strong></article>
        <article className="admin-card"><span>Profesional terbit</span><strong>{data.counts.publishedProfessionals}</strong></article>
        <article className="admin-card"><span>Webinar mendatang</span><strong>{data.counts.upcomingWebinars}</strong></article>
      </div>
      <section className="admin-card admin-dashboard-recent"><div className="admin-main-heading"><h2>Pesan konsultasi terbaru</h2><button className="text-link" type="button" onClick={onOpenMessages}>Buka Pesan Konsultasi</button></div>{data.recentMessages.length ? data.recentMessages.map((message) => <article key={message.id}><strong>{message.full_name}</strong><span>{message.practice_area} · {statusLabel[message.status] || message.status}</span><time dateTime={message.created_at}>{formatWib(message.created_at)}</time></article>) : <p>Belum ada pesan konsultasi.</p>}</section>
    </>}
  </section>;
}
