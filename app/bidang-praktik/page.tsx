import Link from "next/link";
import { metadata } from "@/lib/seo";
import { getPageMetadata } from "@/lib/public-workspace";
import { practiceAreas } from "@/lib/site";
import { BreadcrumbJsonLd, ItemListJsonLd, WebPageJsonLd } from "@/components/json-ld";
import { ServiceCard } from "@/components/service-card";

export const generateMetadata = () => getPageMetadata("practices", metadata.practices);
export const dynamic = "force-dynamic";

export default function PracticesPage() {
  return <><BreadcrumbJsonLd items={[{ name: "Beranda", href: "/" }, { name: "Bidang Praktik", href: "/bidang-praktik" }]} /><WebPageJsonLd type="CollectionPage" path="/bidang-praktik" name="Bidang Praktik Hukum" description="Daftar bidang praktik OOK MUFROHIM & PARTNERS untuk individu, pelaku usaha, dan lembaga keuangan." /><ItemListJsonLd path="/bidang-praktik" name="Bidang praktik OOK MUFROHIM & PARTNERS" items={practiceAreas.map((area) => ({ name: area.name, href: `/bidang-praktik/${area.slug}` }))} /><section className="page-hero"><div className="container"><p className="eyebrow">LAYANAN HUKUM</p><h1>Bidang praktik <em>firma.</em></h1><p>Informasi mengenai litigasi, hukum keluarga, hukum korporasi, debt recovery, ketenagakerjaan, dan kekayaan intelektual.</p></div></section><section className="section"><div className="container"><div className="service-grid">{practiceAreas.map((area, index) => <ServiceCard key={area.slug} area={area} index={index} />)}</div><div style={{ marginTop: 44 }} className="cta-band"><div><p className="eyebrow">PENDEKATAN KEBUTUHAN</p><h2>Setiap langkah dimulai dengan memahami konteks.</h2></div><Link className="button" href="/kontak">Konsultasi awal</Link></div></div></section></>;
}
