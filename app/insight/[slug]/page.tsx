import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { BreadcrumbJsonLd, JsonLd } from "@/components/json-ld";
import { MarkdownContent } from "@/components/markdown-content";
import { CoverImage } from "@/components/cover-image";
import { ReadingProgress } from "@/components/reading-progress";
import { getPublishedInsightResult, getPublishedInsights } from "@/lib/insights";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 180;
export async function generateStaticParams() {
  return (await getPublishedInsights(1000)).map((post) => ({ slug: post.slug }));
}
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await getPublishedInsightResult(slug);
  if (result.status === "not-found") return { title: "Insight tidak ditemukan | OOK MUFROHIM & PARTNERS", robots: { index: false, follow: false, nocache: true } };
  if (result.status === "unavailable") return { title: "Insight belum dapat dimuat | OOK MUFROHIM & PARTNERS", robots: { index: false, follow: true, nocache: true } };
  const post = result.post;
  const title = post.meta_title || `${post.title} | ${SITE_NAME}`;
  const description = post.meta_description || post.summary;
  const url = `${SITE_URL}/insight/${post.slug}`;
  const image = post.cover_image || `${SITE_URL}/opengraph-image`;
  return { title, description, alternates: { canonical: url }, openGraph: { type: "article", title, description, url, siteName: SITE_NAME, locale: "id_ID", publishedTime: post.published_at || undefined, modifiedTime: post.updated_at, images: [{ url: image, width: 1200, height: 630, alt: `Insight hukum OOK MUFROHIM & PARTNERS: ${post.title}` }] }, twitter: { card: "summary_large_image", title, description, images: [post.cover_image || `${SITE_URL}/twitter-image`] }, robots: { index: true, follow: true } };
}

export default async function InsightDetailPage({ params }: Props) {
  const { slug } = await params;
  const result = await getPublishedInsightResult(slug);
  if (result.status === "not-found") notFound();
  if (result.status === "unavailable") return <section className="page-hero"><div className="container"><p className="eyebrow">INSIGHT HUKUM</p><h1>Insight belum dapat dimuat.</h1><p>Konten belum bisa diambil saat ini. Silakan coba lagi nanti.</p><Link className="text-link" href="/insight"><ArrowLeft size={16} /> Kembali ke Insight</Link></div></section>;
  const post = result.post;
  const canonical = `${SITE_URL}/insight/${post.slug}`;
  return <>
    <BreadcrumbJsonLd items={[{ name: "Beranda", href: "/" }, { name: "Insight", href: "/insight" }, { name: post.title, href: `/insight/${post.slug}` }]} />
    {post.published_at && <JsonLd data={{
      "@context": "https://schema.org",
      "@type": "Article",
      "@id": `${canonical}#article`,
      headline: post.title,
      description: post.meta_description || post.summary,
      image: post.cover_image || `${SITE_URL}/opengraph-image`,
      datePublished: post.published_at,
      dateModified: post.updated_at,
      inLanguage: "id",
      articleSection: post.category,
      url: canonical,
      mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
      isPartOf: { "@id": `${SITE_URL}/#website` },
      ...(post.author ? { author: { "@type": "Person", name: post.author, ...(post.author.toLocaleLowerCase("id-ID").includes("ook mufrohim") ? { "@id": `${SITE_URL}/profesional/ook-mufrohim#person`, url: `${SITE_URL}/profesional/ook-mufrohim` } : {}) } } : {}),
      publisher: { "@id": `${SITE_URL}/#organization` },
    }} />}
    <article>
      <ReadingProgress />
      <header className="page-hero"><div className="container"><p className="eyebrow">{post.category}</p><h1>{post.title}</h1><p>{post.summary}</p><p className="form-note">{post.author ? `Oleh ${post.author}` : "Penulis belum dicantumkan"}{post.published_at ? ` · ${new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(new Date(post.published_at))}` : ""}</p></div></header>
      <section className="section"><div className="container" style={{ maxWidth: 900 }}><Link href="/insight" className="text-link"><ArrowLeft size={16} /> Kembali ke Insight</Link>{post.cover_image && <div className="article-cover"><CoverImage src={post.cover_image} alt={`Ilustrasi artikel: ${post.title}`} /></div>}<div style={{ marginTop: 28 }}><MarkdownContent source={post.content_markdown} /></div><p className="privacy-note">Informasi ini bersifat umum dan bukan nasihat hukum untuk perkara tertentu. Konsultasi awal tidak dengan sendirinya membentuk hubungan advokat-klien.</p></div></section>
    </article>
  </>;
}
