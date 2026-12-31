import type { Metadata } from "next";
import { BreadcrumbJsonLd, ItemListJsonLd, WebPageJsonLd } from "@/components/json-ld";
import { InsightBrowser } from "@/components/insight-browser";
import { metadata } from "@/lib/seo";
import { getPageMetadata } from "@/lib/public-workspace";
import { getPublishedInsightsResult } from "@/lib/insights";
import { pageSeo } from "@/lib/site";

export const generateMetadata = (): Promise<Metadata> => getPageMetadata("insight", metadata.insight);
export const revalidate = 180;

export default async function InsightPage() {
  const { posts, unavailable } = await getPublishedInsightsResult(1000);
  return <>
    <BreadcrumbJsonLd items={[{ name: "Beranda", href: "/" }, { name: "Insight", href: "/insight" }]} />
    <WebPageJsonLd type="CollectionPage" path="/insight" name={pageSeo.insight.title} description={pageSeo.insight.description} />
    <section className="page-hero"><div className="container"><p className="eyebrow">INSIGHT HUKUM</p><h1>Pengetahuan hukum, <em>lebih mudah dipahami.</em></h1><p>Pembahasan umum seputar hukum bisnis dan sengketa. Informasi pada setiap artikel bersifat umum dan bukan nasihat hukum untuk perkara tertentu.</p></div></section>
    <section className="section"><div className="container">
    {posts.length > 0 && <ItemListJsonLd path="/insight" name="Artikel Insight Hukum" items={posts.map((post) => ({ name: post.title, href: `/insight/${post.slug}` }))} />}
    <InsightBrowser posts={posts} unavailable={unavailable} />
    </div></section>
  </>;
}
