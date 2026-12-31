"use client";

import { useEffect, useState } from "react";

type DashboardData = { counts: { insights: number; team: number; experience: number; webinar: number; messages: number }; recentMessages: { id: string; full_name: string; practice_area: string; status: string; created_at: string }[] };

export function DashboardPanel() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    fetch("/api/admin/dashboard", { cache: "no-store" }).then(async (response) => {
      const result = await response.json().catch(() => ({})) as DashboardData & { message?: string };
      if (!active) return;
      if (!response.ok) setError(result.message || "Ringkasan belum dapat dimuat.");
      else setData(result);
    }).catch(() => { if (active) setError("Koneksi terputus. Coba muat ulang."); });
    return () => { active = false; };
  }, []);
  return <section className="admin-workspace"><div className="admin-main-heading"><div><p className="eyebrow">PANEL ADMIN</p><h1>Dashboard</h1></div></div>{error && <p className="status-message" role="alert">{error}</p>}{data && <><div className="admin-dashboard-cards">{(["insights", "team", "experience", "webinar", "messages"] as const).map((key) => <article className="admin-card" key={key}><span>{key === "team" ? "Tim profesional" : key === "experience" ? "Pengalaman" : key === "webinar" ? "Webinar" : key === "messages" ? "Pesan konsultasi" : "Insights"}</span><strong>{data.counts[key]}</strong></article>)}</div><section className="admin-card admin-dashboard-recent"><h2>Pesan konsultasi terbaru</h2>{data.recentMessages.length ? data.recentMessages.map((message) => <article key={message.id}><strong>{message.full_name}</strong><span>{message.practice_area} · {message.status}</span><time dateTime={message.created_at}>{new Date(message.created_at).toLocaleString("id-ID")}</time></article>) : <p>Belum ada pesan konsultasi.</p>}</section></>}</section>;
}
