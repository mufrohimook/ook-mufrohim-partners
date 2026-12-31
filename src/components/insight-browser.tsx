"use client";

import Link from "next/link";
import { Search, ArrowRight } from "lucide-react";
import { useMemo, useState } from "react";
import type { InsightPreview } from "@/lib/types";
import { CoverImage } from "@/components/cover-image";

const PAGE_SIZE = 9;

export function InsightBrowser({ posts: initialPosts, unavailable = false }: { posts: InsightPreview[]; unavailable?: boolean }) {
  const [posts, setPosts] = useState(initialPosts);
  const [loadFailed, setLoadFailed] = useState(unavailable);
  const [retrying, setRetrying] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Semua kategori");
  const [page, setPage] = useState(1);
  const categories = ["Semua kategori", ...Array.from(new Set(posts.map((post) => post.category))).filter(Boolean).sort()];
  const filtered = useMemo(() => posts.filter((post) => {
    const text = `${post.title} ${post.summary} ${post.category}`.toLocaleLowerCase("id-ID");
    return text.includes(query.toLocaleLowerCase("id-ID")) && (category === "Semua kategori" || post.category === category);
  }), [posts, query, category]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  async function retry() {
    setRetrying(true);
    try {
      const response = await fetch("/api/insights", { cache: "no-store", signal: AbortSignal.timeout(12000) });
      const result = await response.json() as { posts?: InsightPreview[]; unavailable?: boolean };
      if (!response.ok || result.unavailable || !Array.isArray(result.posts)) throw new Error("Insight unavailable");
      setPosts(result.posts);
      setLoadFailed(false);
      setPage(1);
    } catch {
      setLoadFailed(true);
    } finally {
      setRetrying(false);
    }
  }

  if (loadFailed) return <div className="status-message" role="alert">
    <p>Insight belum dapat dimuat. Silakan coba lagi.</p>
    <button className="button button--outline" type="button" disabled={retrying} onClick={() => void retry()}>{retrying ? "Memuat insight…" : "Coba lagi"}</button>
  </div>;

  return <>
    <div className="filter-bar">
      <label className="form-field" style={{ flex: "1 1 300px" }}><span className="honeypot">Cari insight</span><span className="sr-only">Cari insight</span><div style={{ position: "relative" }}><Search size={17} aria-hidden="true" style={{ position: "absolute", left: 13, top: 15, color: "var(--muted)" }} /><input className="input" style={{ paddingLeft: 40 }} value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Cari insight hukum…" /></div></label>
      <label className="form-field" style={{ minWidth: 210 }}><span className="sr-only">Filter kategori</span><select className="select" value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
    </div>
    {visible.length ? <div className="insight-grid">{visible.map((post) => <article className="insight-card" key={post.id}>{post.cover_image && <CoverImage src={post.cover_image} alt={`Ilustrasi artikel: ${post.title}`} />}<p className="eyebrow">{post.category}{post.published_at ? ` · ${new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "Asia/Jakarta" }).format(new Date(post.published_at))}` : ""}</p><h2>{post.title}</h2><p>{post.summary}</p><Link className="text-link" href={`/insight/${post.slug}`}>Baca insight <ArrowRight size={16} /></Link></article>)}</div> : <div className="status-message" role="status">{posts.length ? "Tidak ada insight yang sesuai dengan pencarian." : "Belum ada insight yang dipublikasikan."}</div>}
    {pageCount > 1 && <div className="pagination"><button className="button button--outline" disabled={page === 1} onClick={() => setPage(page - 1)}>Sebelumnya</button><span>Halaman {page} dari {pageCount}</span><button className="button button--outline" disabled={page === pageCount} onClick={() => setPage(page + 1)}>Berikutnya</button></div>}
  </>;
}
