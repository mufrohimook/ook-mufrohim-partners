import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { BreadcrumbJsonLd, JsonLd } from "@/components/json-ld";
import { SITE_URL } from "@/lib/site";
import { practiceAreas } from "@/lib/site";
import { createMetadata } from "@/lib/seo";
import { seoServices } from "@/content/seo-services";
import { serviceGuides } from "@/content/service-guides";
import { SeoServicePage } from "@/components/seo-service-page";

type Props = { params: Promise<{ slug: string }> };
const aliases = new Set(["perceraian", "retainer-lawyer"]);

export const dynamicParams = false;

export function generateStaticParams() {
  return practiceAreas.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (aliases.has(slug)) return {};
  const seoService = seoServices.find((item) => item.slug === slug);
  if (seoService) {
    const entries: Record<string, { title: string; description: string }> = {
      "kredit-macet": { title: "Kredit Macet Jakarta | OOK MUFROHIM", description: "Pelajari dokumen kredit, somasi bank, restrukturisasi, jaminan, tenggat, dan pilihan pembahasan dari sisi debitur maupun kreditur." },
      lelang: { title: "Sengketa Lelang Jakarta | OOK MUFROHIM", description: "Kenali pemeriksaan pemberitahuan, objek, nilai limit, risalah, dan dokumen terkait sengketa lelang hak tanggungan di Jakarta." },
    };
    return createMetadata(entries[slug] ?? { title: `${seoService.title} | OOK MUFROHIM`, description: seoService.intro }, `/bidang-praktik/${slug}`);
  }
  const area = practiceAreas.find((item) => item.slug === slug);
  if (!area) return {};
  const entries: Record<string, { title: string; description: string }> = {
    litigasi: { title: "Litigasi Perdata Jakarta | OOK MUFROHIM", description: "Pahami cara menata kronologi, dokumen, bukti, tenggat, forum, dan pilihan pendampingan dalam sengketa perdata di Jakarta." },
    corporate: { title: "Hukum Korporasi Jakarta | OOK MUFROHIM", description: "Bahas penelaahan kontrak dan hukum korporasi, kewenangan penandatangan, tata kelola dokumen, transaksi, serta risiko usaha." },
    "debt-recovery": { title: "Debt Recovery Jakarta | OOK MUFROHIM", description: "Informasi pemulihan piutang dari sisi kreditur, termasuk penataan bukti tagihan, somasi, negosiasi, gugatan, dan jaminan." },
    "corporate-retainer": { title: "Retainer Lawyer Jakarta | OOK MUFROHIM", description: "Pelajari ruang lingkup retainer lawyer, instruksi dan tata kelola layanan hukum berkala, pengecualian, serta penugasan per perkara." },
    "perceraian-hukum-keluarga": { title: "Pengacara Perceraian Jakarta Selatan | OOK MUFROHIM", description: "Pahami cerai gugat, cerai talak, forum, pengasuhan anak, nafkah, harta bersama, dan dokumen awal untuk konsultasi keluarga." },
    "employment": { title: "Hukum Ketenagakerjaan | OOK MUFROHIM", description: "Lihat informasi layanan ketenagakerjaan yang tercantum pada situs firma dan ajukan pertanyaan awal melalui halaman kontak." },
    "intellectual-property": { title: "Kekayaan Intelektual | OOK MUFROHIM", description: "Lihat informasi layanan kekayaan intelektual yang tercantum pada situs firma dan ajukan pertanyaan awal melalui halaman kontak." },
    "kredit-macet": { title: "Kredit Macet Jakarta | OOK MUFROHIM", description: "Pelajari dokumen kredit, somasi bank, restrukturisasi, jaminan, tenggat, dan pilihan pembahasan dari sisi debitur maupun kreditur." },
    "lelang": { title: "Sengketa Lelang Jakarta | OOK MUFROHIM", description: "Kenali pemeriksaan pemberitahuan, objek, nilai limit, risalah, dan dokumen yang dapat relevan dalam sengketa lelang hak tanggungan." },
  };
  return createMetadata(entries[slug] ?? { title: `${area.name} | OOK MUFROHIM`, description: area.summary }, `/bidang-praktik/${slug}`);
}

export default async function PracticeDetailPage({ params }: Props) {
  const { slug } = await params;
  if (aliases.has(slug)) notFound();
  const seoService = seoServices.find((item) => item.slug === slug);
  if (seoService) return <SeoServicePage service={seoService} guide={serviceGuides[slug]} />;
  const area = practiceAreas.find((item) => item.slug === slug);
  if (!area) notFound();
  const guide = serviceGuides[slug];
  if (guide) {
    const service = {
      slug: area.slug,
      title: area.name,
      keyword: area.name,
      intro: area.summary,
      when: area.details,
      steps: ["Susun kronologi dan tujuan konsultasi.", "Kumpulkan dokumen dan korespondensi relevan.", "Telaah forum, tenggat, risiko, dan opsi yang dapat dibahas.", "Sepakati ruang lingkup pendampingan bila akan dilanjutkan."],
      documents: ["Identitas dan dokumen kewenangan para pihak.", "Perjanjian, surat, dan dokumen utama yang relevan.", "Bukti komunikasi, pembayaran, dan kronologi."],
      mistakes: ["Mengabaikan tanggal dan tenggat pada surat.", "Mengambil kesimpulan sebelum memeriksa dokumen lengkap.", "Mengirim informasi rahasia melalui kanal publik."],
      faqs: [{ q: "Apa yang dibahas dalam konsultasi awal?", a: "Konteks, dokumen, tujuan, tenggat, dan pertanyaan hukum yang ingin dipahami." }, { q: "Apakah langkah hukum tertentu dapat dipastikan sejak awal?", a: "Tidak. Opsi dibahas setelah fakta dan dokumen yang relevan ditelaah." }, { q: "Dokumen apa yang perlu disiapkan?", a: "Kronologi dan dokumen utama yang menunjukkan hubungan hukum serta komunikasi." }, { q: "Apakah konsultasi membentuk hubungan advokat-klien?", a: "Tidak. Hubungan dan ruang lingkup kerja memerlukan kesepakatan jasa hukum." }, { q: "Apakah konsultasi menentukan hasil perkara?", a: "Tidak. Hasil proses ditentukan oleh fakta, bukti, pihak terkait, dan forum yang berwenang." }, { q: "Bagaimana memulai pembahasan?", a: "Sampaikan ringkasan kebutuhan melalui halaman kontak tanpa melampirkan data sensitif pada formulir publik." }],
      body: [area.summary, ...area.details.map((item) => `${item} merupakan bagian ruang lingkup yang dapat dibahas setelah konteks dan dokumen dipahami.`)],
    };
    return <SeoServicePage service={service} guide={guide} />;
  }
  return <><BreadcrumbJsonLd items={[{ name: "Beranda", href: "/" }, { name: "Bidang Praktik", href: "/bidang-praktik" }, { name: area.name, href: `/bidang-praktik/${area.slug}` }]} /><JsonLd data={{ "@context": "https://schema.org", "@type": "Service", "@id": `${SITE_URL}/bidang-praktik/${area.slug}#service`, name: area.name, description: area.summary, provider: { "@id": `${SITE_URL}/#organization` }, areaServed: "Indonesia" }} /><section className="page-hero"><div className="container"><p className="eyebrow">BIDANG PRAKTIK</p><h1>{area.name.split(" & ")[0]} <em>{area.name.includes(" & ") ? `& ${area.name.split(" & ").slice(1).join(" & ")}` : ""}</em></h1><p>{area.summary}</p></div></section><section className="section"><div className="container detail-grid"><div className="prose"><h2>Cakupan layanan</h2><p>{area.summary}</p><ul>{area.details.map((detail) => <li key={detail}>{detail}</li>)}</ul><p>Lingkup dan langkah yang sesuai bergantung pada fakta serta dokumen dari setiap kebutuhan.</p></div><aside className="detail-aside"><h2>Diskusikan kebutuhan Anda</h2><p>Mulai dengan konsultasi awal untuk menjelaskan konteks dan menentukan langkah pembahasan.</p><Link className="button" href="/kontak">Formulir konsultasi <ArrowRight size={16} /></Link><p className="form-note"><Check size={14} /> Informasi awal bukan nasihat hukum.</p></aside></div></section></>;
}
