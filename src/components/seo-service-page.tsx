import Link from "next/link";
import { BreadcrumbJsonLd, FAQJsonLd, JsonLd } from "@/components/json-ld";
import { SITE_URL } from "@/lib/site";
import type { SeoService } from "@/content/seo-services";
import type { serviceGuides } from "@/content/service-guides";

type Guide = (typeof serviceGuides)[string];

function GuideParagraph({ text }: { text: string }) {
  const pieces = text.split(/(\[[^\]]+\]\(\/[^)]+\))/g);
  return <p>{pieces.map((piece, index) => {
    const link = /^\[([^\]]+)\]\((\/[^)]+)\)$/.exec(piece);
    return link ? <Link key={`${link[2]}-${index}`} href={link[2]}>{link[1]}</Link> : piece;
  })}</p>;
}

export function SeoServicePage({ service, guide }: { service: SeoService; guide?: Guide }) {
  const url = `${SITE_URL}/bidang-praktik/${service.slug}`;
  const related = [
    ["Kredit macet", "/bidang-praktik/kredit-macet"],
    ["Sengketa lelang", "/bidang-praktik/lelang"],
    ["Debt recovery", "/bidang-praktik/debt-recovery"],
    ["Perceraian dan hukum keluarga", "/bidang-praktik/perceraian-hukum-keluarga"],
    ["Corporate legal retainer", "/bidang-praktik/corporate-retainer"],
    ["Hukum korporasi", "/bidang-praktik/corporate"],
    ["Litigasi", "/bidang-praktik/litigasi"],
  ].filter(([, href]) => href !== `/bidang-praktik/${service.slug}`);
  return <>
    <BreadcrumbJsonLd items={[{ name: "Beranda", href: "/" }, { name: "Bidang Praktik", href: "/bidang-praktik" }, { name: service.title, href: `/bidang-praktik/${service.slug}` }]} />
    <JsonLd data={{ "@context": "https://schema.org", "@type": "Service", "@id": `${url}#service`, name: service.title, description: service.intro, url, provider: { "@id": `${SITE_URL}/#organization` }, areaServed: { "@type": "Country", name: "Indonesia" } }} />
    <FAQJsonLd items={service.faqs.map((f) => ({ question: f.q, answer: f.a }))} id={`${url}#faq`} />
    <section className="page-hero"><div className="container"><p className="eyebrow">BIDANG PRAKTIK · JAKARTA</p><h1>{service.title}</h1><p>{service.intro}</p></div></section>
    <section className="section seo-service-page"><div className="container detail-grid"><article className="prose">
      <p className="seo-answer"><strong>{service.keyword}</strong> membantu pembaca memahami konteks hukum, dokumen, dan pilihan pembahasan yang mungkin relevan. Setiap kebutuhan dinilai berdasarkan fakta, tenggat, tujuan, serta aturan yang berlaku; uraian ini bersifat informasi umum dan tidak menggantikan telaah dokumen individual.</p>
      {service.body.map((p, i) => <GuideParagraph key={`body-${i}`} text={p} />)}
      {guide?.sections.map((section) => <section key={section.title}><h2>{section.title}</h2>{section.paragraphs.map((paragraph, index) => <GuideParagraph key={index} text={paragraph} />)}</section>)}
      <h2>Kapan layanan ini dibutuhkan?</h2><ul>{service.when.map((x) => <li key={x}>{x}</li>)}</ul>
      <h2>Dasar hukum dan bahan rujukan</h2><p>{guide?.legalBasis ?? "Dasar hukum dan prosedur yang relevan ditentukan setelah jenis hubungan hukum, forum, dokumen, dan tahap kebutuhan dipahami. Ketentuan yang berlaku dapat berbeda menurut fakta dan tanggal peristiwa."}</p>
      {guide?.sources.length ? <ul>{guide.sources.map((source) => <li key={source.href}><a href={source.href} target="_blank" rel="noreferrer">{source.title}</a> — {source.note}</li>)}</ul> : <p>Rujukan spesifik perlu ditentukan sesuai bentuk hubungan hukum, forum, kegiatan, dan dokumen yang diperiksa. Sebelum mengambil langkah, cocokkan naskah peraturan dan status berlakunya melalui sumber resmi yang relevan.</p>}
      <h2>Langkah proses</h2><ol>{service.steps.map((x) => <li key={x}>{x}</li>)}</ol>
      <h2>Dokumen yang disiapkan</h2><ul>{service.documents.map((x) => <li key={x}>{x}</li>)}</ul>
      <h2>Kesalahan umum yang perlu dihindari</h2><ul>{service.mistakes.map((x) => <li key={x}>{x}</li>)}</ul>
      {guide?.comparison && <><h2>{guide.comparison.heading}</h2><div className="table-scroll"><table><thead><tr><th scope="col">Aspek</th><th scope="col">{guide.comparison.columns[0]}</th><th scope="col">{guide.comparison.columns[1]}</th></tr></thead><tbody>{guide.comparison.rows.map(([left, right], i) => <tr key={i}><th scope="row">{["Fokus", "Dokumen", "Hal yang perlu dicermati"][i] ?? `Aspek ${i + 1}`}</th><td>{left}</td><td>{right}</td></tr>)}</tbody></table></div></>}
      <h2>Pertanyaan umum</h2><div className="faq-list">{service.faqs.map((f) => <details className="faq-item" key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
      <h2>Informasi dan konsultasi</h2><p>Untuk membahas kebutuhan tertentu, sampaikan ringkasan konteks, dokumen utama, dan tenggat yang diketahui melalui halaman kontak. Jangan kirim data pribadi atau dokumen rahasia melalui kanal publik sebelum saluran dan penggunaannya disepakati.</p>
      <div className="cta-band seo-cta"><div><p className="eyebrow">KONSULTASI AWAL</p><h2>Mulai dari ringkasan kebutuhan Anda.</h2><p>Interaksi awal bukan nasihat hukum dan tidak membentuk hubungan advokat-klien.</p></div><div><Link className="button" href="/kontak">Jadwalkan konsultasi</Link><a className="text-link" href="https://wa.me/628592827391">WhatsApp 0859 2827 391</a></div></div>
      <p className="seo-byline">Disusun oleh <Link href="/profesional/ook-mufrohim">Ook Mufrohim, S.H., M.H.</Link> · Terakhir diperbarui: 12 Desember 2026</p>
    </article><aside className="detail-aside"><h2>Layanan terkait</h2>{related.slice(0, 5).map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}<h2>Panduan hukum</h2><Link href="/glosarium">Glosarium hukum</Link><Link href="/faq">Pertanyaan umum</Link></aside></div></section>
  </>;
}
