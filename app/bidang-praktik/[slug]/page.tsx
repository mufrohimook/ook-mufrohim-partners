import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { BreadcrumbJsonLd, JsonLd } from "@/components/json-ld";
import { practiceAreas, SITE_URL } from "@/lib/site";
import { createMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() { return practiceAreas.map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const area = practiceAreas.find((item) => item.slug === slug);
  return area ? createMetadata({ title: `${area.name} | OOK MUFROHIM & PARTNERS`, description: `${area.summary} Pelajari cakupan layanan dan ajukan konsultasi awal kepada OOK MUFROHIM & PARTNERS.` }, `/bidang-praktik/${slug}`) : {};
}

export default async function PracticeDetailPage({ params }: Props) {
  const { slug } = await params;
  const area = practiceAreas.find((item) => item.slug === slug);
  if (!area) notFound();
  return <>
    <BreadcrumbJsonLd items={[{ name: "Beranda", href: "/" }, { name: "Bidang Praktik", href: "/bidang-praktik" }, { name: area.name, href: `/bidang-praktik/${area.slug}` }]} />
    <JsonLd data={{ "@context": "https://schema.org", "@type": "Service", "@id": `${SITE_URL}/bidang-praktik/${area.slug}#service`, name: area.name, description: area.summary, provider: { "@id": `${SITE_URL}/#organization` }, areaServed: "Indonesia" }} />
    <section className="page-hero"><div className="container"><p className="eyebrow">BIDANG PRAKTIK</p><h1>{area.name.split(" & ")[0]} <em>{area.name.includes(" & ") ? `& ${area.name.split(" & ").slice(1).join(" & ")}` : ""}</em></h1><p>{area.summary}</p></div></section>
    <section className="section"><div className="container detail-grid"><div className="prose"><h2>Cakupan layanan</h2><p>{area.summary}</p><ul>{area.details.map((detail) => <li key={detail}>{detail}</li>)}</ul><p>Lingkup dan langkah yang sesuai bergantung pada fakta serta dokumen dari setiap kebutuhan.</p></div><aside className="detail-aside"><h2>Diskusikan kebutuhan Anda</h2><p>Mulai dengan konsultasi awal untuk menjelaskan konteks dan menentukan langkah pembahasan.</p><Link className="button" href="/kontak">Formulir konsultasi <ArrowRight size={16} /></Link><p className="form-note"><Check size={14} /> Informasi awal bukan nasihat hukum.</p></aside></div></section>
  </>;
}
