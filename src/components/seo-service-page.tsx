import Link from "next/link";
import { BreadcrumbJsonLd, FAQJsonLd, JsonLd } from "@/components/json-ld";
import { SITE_URL } from "@/lib/site";
import type { SeoService } from "@/content/seo-services";

export function SeoServicePage({ service }: { service: SeoService }) {
  const url = `${SITE_URL}/bidang-praktik/${service.slug}`;
  return <>
    <BreadcrumbJsonLd items={[{ name: "Beranda", href: "/" }, { name: "Bidang Praktik", href: "/bidang-praktik" }, { name: service.title, href: `/bidang-praktik/${service.slug}` }]} />
    <JsonLd data={{ "@context": "https://schema.org", "@type": "Service", "@id": `${url}#service`, name: service.title, description: service.intro, url, provider: { "@id": `${SITE_URL}/#organization` }, areaServed: { "@type": "Country", name: "Indonesia" } }} />
    <FAQJsonLd items={service.faqs.map((f) => ({ question: f.q, answer: f.a }))} id={`${url}#faq`} />
    <section className="page-hero"><div className="container"><p className="eyebrow">BIDANG PRAKTIK · JAKARTA</p><h1>{service.title}</h1><p>{service.intro}</p></div></section>
    <main className="section seo-service-page"><div className="container detail-grid"><article className="prose">
      <p className="seo-answer"><strong>{service.keyword}</strong> membantu klien memahami konteks, dokumen, pilihan komunikasi, dan proses hukum yang mungkin relevan. Setiap langkah dibahas berdasarkan informasi yang tersedia, tujuan konsultasi, tenggat, dan kebutuhan pendampingan.</p>
      {service.body.map((p, i) => <p key={i}>{p}</p>)}
      <h2>Kapan layanan ini dibutuhkan?</h2><ul>{service.when.map((x) => <li key={x}>{x}</li>)}</ul>
      <h2>Langkah proses</h2><ol>{service.steps.map((x) => <li key={x}>{x}</li>)}</ol>
      <h2>Dokumen yang disiapkan</h2><ul>{service.documents.map((x) => <li key={x}>{x}</li>)}</ul>
      <h2>Kesalahan umum</h2><ul>{service.mistakes.map((x) => <li key={x}>{x}</li>)}</ul>
      <h2>Pertanyaan umum</h2><div className="faq-list">{service.faqs.map((f) => <details className="faq-item" key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
      <div className="cta-band seo-cta"><div><p className="eyebrow">KONSULTASI AWAL</p><h2>Mulai dari ringkasan kebutuhan Anda.</h2><p>Interaksi awal bukan nasihat hukum dan tidak membentuk hubungan advokat-klien.</p></div><div><Link className="button" href="/kontak">Jadwalkan konsultasi</Link><a className="text-link" href="https://wa.me/628592827391">WhatsApp 0859 2827 391</a></div></div>
      <p className="seo-byline">Ditulis oleh Ook Mufrohim, S.H., M.H. · Terakhir diperbarui: 10 Desember 2026</p>
    </article><aside className="detail-aside"><h2>Layanan terkait</h2><Link href="/bidang-praktik/kredit-macet">Kredit macet</Link><Link href="/bidang-praktik/lelang">Sengketa lelang</Link><Link href="/bidang-praktik/perceraian">Perceraian</Link><Link href="/bidang-praktik/retainer-lawyer">Retainer lawyer</Link></aside></div></main>
  </>;
}
