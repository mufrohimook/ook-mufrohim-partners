import { Suspense } from "react";
import type { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/components/json-ld";
import { InsightBrowser } from "@/components/insight-browser";
import { metadata } from "@/lib/seo";
import { getPublishedInsights } from "@/lib/insights";

export const dynamic = "force-dynamic";
export const generateMetadata = (): Metadata => metadata.insight;

async function InsightContent() {
  const posts = await getPublishedInsights(1000);
  return <InsightBrowser posts={posts} />;
}

function InsightSkeleton() {
  return <div className="insight-grid" aria-label="Memuat insight">{[0, 1, 2].map((item) => <div className="skeleton" key={item} />)}</div>;
}

export default function InsightPage() {
  return <>
    <BreadcrumbJsonLd items={[{ name: "Beranda", href: "/" }, { name: "Insight", href: "/insight" }]} />
    <section className="page-hero"><div className="container"><p className="eyebrow">INSIGHT HUKUM</p><h1>Pengetahuan hukum, <em>lebih mudah dipahami.</em></h1><p>Pembahasan umum seputar hukum bisnis dan sengketa. Setiap artikel perlu ditinjau advokat sebelum dipublikasikan.</p></div></section>
    <section className="section"><div className="container"><Suspense fallback={<InsightSkeleton />}><InsightContent /></Suspense></div></section>
  </>;
}
