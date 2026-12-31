import Image from "next/image";
import Link from "next/link";
import { metadata } from "@/lib/seo";
import { getPageMetadata } from "@/lib/public-workspace";
import { BreadcrumbJsonLd, WebPageJsonLd } from "@/components/json-ld";
import { Reveal } from "@/components/reveal";
import { firmProfile, principles } from "@/content/site";
import { practiceAreas } from "@/lib/site";

export const generateMetadata = () => getPageMetadata("about", metadata.about);
export const dynamic = "force-dynamic";

export default function AboutPage() {
  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Beranda", href: "/" }, { name: "Tentang", href: "/tentang" }]} />
      <WebPageJsonLd type="AboutPage" path="/tentang" name="Tentang OOK MUFROHIM & PARTNERS" description="Profil firma hukum OOK MUFROHIM & PARTNERS, pendekatan kerja, dan bidang praktik." />
      <section className="page-hero"><div className="container"><p className="eyebrow">TENTANG KAMI</p><h1>Rekan hukum yang <em>mendengarkan.</em></h1><p>OOK MUFROHIM & PARTNERS berkomitmen memberikan pelayanan hukum berdasarkan profesionalisme dan integritas.</p></div></section>
      <section className="section"><div className="container detail-grid"><div className="prose"><h2>Profesionalisme yang dibangun atas integritas.</h2><p>{firmProfile.description}</p><p>{firmProfile.about}</p><p>{firmProfile.serviceScope}</p><p><Link className="text-link" href="/profesional/ook-mufrohim">Lihat profil Managing Partner</Link></p></div><aside className="detail-aside profile-aside"><Image className="profile-photo" src="/images/ook-mufrohim.png" alt="Ook Mufrohim, S.H., M.H., Managing Partner OOK MUFROHIM & PARTNERS" width={420} height={420} /><h2>Ook Mufrohim, <span className="profile-credentials">S.H., M.H.</span></h2><p>Managing Partner</p></aside></div></section>
      <section className="section section--cream"><div className="container"><Reveal className="section-heading"><p className="eyebrow">NILAI FIRMA</p><h2>Komunikasi yang jelas. Pendekatan yang cermat.</h2></Reveal><div className="trust-row">{principles.map((principle) => <div className="trust-item" key={principle.title}><h3>{principle.title}</h3><p>{principle.description}</p></div>)}</div></div></section>
      <section className="section"><div className="container"><Reveal className="section-heading"><p className="eyebrow">BIDANG PRAKTIK</p><h2>Ruang lingkup yang dapat dibahas.</h2><p>Setiap kebutuhan dinilai berdasarkan fakta, dokumen, dan tujuan yang disampaikan.</p></Reveal><div className="trust-row">{practiceAreas.map((area) => <div className="trust-item" key={area.slug}><h3><Link href={`/bidang-praktik/${area.slug}`}>{area.name}</Link></h3><p>{area.summary}</p></div>)}</div><p className="practice-overview-link"><Link className="text-link" href="/bidang-praktik">Lihat seluruh bidang praktik</Link></p></div></section>
    </>
  );
}
