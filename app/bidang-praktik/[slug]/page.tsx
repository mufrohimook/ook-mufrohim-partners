import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { BreadcrumbJsonLd, JsonLd } from "@/components/json-ld";
import { practiceAreas, SITE_URL } from "@/lib/site";
import { createMetadata } from "@/lib/seo";
import { seoServices } from "@/content/seo-services";
import { SeoServicePage } from "@/components/seo-service-page";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() { return [...practiceAreas.map(({ slug }) => ({ slug })), ...seoServices.map(({ slug }) => ({ slug }))]; }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const seoService = seoServices.find((item) => item.slug === slug);
  if (seoService) {
    const shortTitles: Record<string, string> = {
      "kredit-macet": "Kredit Macet Jakarta | OOK MUFROHIM",
      lelang: "Sengketa Lelang Jakarta | OOK MUFROHIM",
      perceraian: "Perceraian Jakarta Selatan | OOK MUFROHIM",
      "retainer-lawyer": "Retainer Lawyer Jakarta | OOK MUFROHIM",
    };
    const descriptions: Record<string, string> = {
      "kredit-macet": "Bahas penyelesaian kredit macet, restrukturisasi, somasi bank, dan posisi debitur atau kreditur di Jakarta bersama OOK MUFROHIM & PARTNERS.",
      lelang: "Pelajari penanganan sengketa lelang, hak tanggungan, risalah lelang, nilai limit, dan perlawanan pihak ketiga di Jakarta.",
      perceraian: "Konsultasikan cerai gugat, cerai talak, hak asuh, nafkah, dan harta bersama di Jakarta Selatan dengan OOK MUFROHIM & PARTNERS.",
      "retainer-lawyer": "Bahas retainer lawyer untuk perusahaan, UMKM, dan lembaga keuangan, termasuk ruang lingkup konsultasi dan review dokumen hukum.",
    };
    return createMetadata({ title: shortTitles[slug] ?? `${seoService.title} | OOK MUFROHIM`, description: descriptions[slug] ?? seoService.intro }, `/bidang-praktik/${slug}`);
  }
  const area = practiceAreas.find((item) => item.slug === slug);
  const areaDescriptions: Record<string, string> = {
    litigasi: "Pendampingan litigasi dan sengketa perdata untuk memahami dokumen, pilihan proses, dan langkah konsultasi awal di Jakarta.",
    corporate: "Konsultasi hukum korporasi untuk pendirian, kontrak, perizinan, dan kebutuhan bisnis berdasarkan informasi yang tersedia.",
    "debt-recovery": "Pembahasan debt recovery dan penagihan kewajiban dengan penelaahan dokumen, komunikasi, dan pilihan penyelesaian hukum.",
    employment: "Konsultasi hukum ketenagakerjaan mengenai hubungan kerja, dokumen, dan penyelesaian kebutuhan perusahaan atau pekerja.",
    "intellectual-property": "Konsultasi kekayaan intelektual terkait perlindungan, penggunaan, dan penanganan dokumen sesuai kebutuhan hukum.",
    "corporate-retainer": "Pendampingan corporate legal retainer untuk kebutuhan konsultasi, review dokumen, dan koordinasi hukum berkala.",
  };
  return area ? createMetadata({ title: `${area.name} | OOK MUFROHIM & PARTNERS`, description: areaDescriptions[slug] ?? area.summary }, `/bidang-praktik/${slug}`) : {};
}

export default async function PracticeDetailPage({ params }: Props) {
  const { slug } = await params;
  const seoService = seoServices.find((item) => item.slug === slug);
  if (seoService) return <SeoServicePage service={seoService} />;
  const area = practiceAreas.find((item) => item.slug === slug);
  if (!area) notFound();
  return <>
    <BreadcrumbJsonLd items={[{ name: "Beranda", href: "/" }, { name: "Bidang Praktik", href: "/bidang-praktik" }, { name: area.name, href: `/bidang-praktik/${area.slug}` }]} />
    <JsonLd data={{ "@context": "https://schema.org", "@type": "Service", "@id": `${SITE_URL}/bidang-praktik/${area.slug}#service`, name: area.name, description: area.summary, provider: { "@id": `${SITE_URL}/#organization` }, areaServed: "Indonesia" }} />
    <section className="page-hero"><div className="container"><p className="eyebrow">BIDANG PRAKTIK</p><h1>{area.name.split(" & ")[0]} <em>{area.name.includes(" & ") ? `& ${area.name.split(" & ").slice(1).join(" & ")}` : ""}</em></h1><p>{area.summary}</p></div></section>
    <section className="section"><div className="container detail-grid"><div className="prose"><h2>Cakupan layanan</h2><p>{area.summary}</p><ul>{area.details.map((detail) => <li key={detail}>{detail}</li>)}</ul><p>Lingkup dan langkah yang sesuai bergantung pada fakta serta dokumen dari setiap kebutuhan.</p></div><aside className="detail-aside"><h2>Diskusikan kebutuhan Anda</h2><p>Mulai dengan konsultasi awal untuk menjelaskan konteks dan menentukan langkah pembahasan.</p><Link className="button" href="/kontak">Formulir konsultasi <ArrowRight size={16} /></Link><p className="form-note"><Check size={14} /> Informasi awal bukan nasihat hukum.</p></aside></div></section>
  </>;
}
