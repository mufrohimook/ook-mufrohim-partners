import Image from "next/image";
import { metadata } from "@/lib/seo";
import { BreadcrumbJsonLd } from "@/components/json-ld";
import { Reveal } from "@/components/reveal";

export const generateMetadata = () => metadata.about;

export default function AboutPage() {
  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Beranda", href: "/" }, { name: "Tentang", href: "/tentang" }]} />
      <section className="page-hero"><div className="container"><p className="eyebrow">TENTANG KAMI</p><h1>Rekan hukum yang <em>mendengarkan.</em></h1><p>OOK MUFROHIM & PARTNERS berkomitmen memberikan pelayanan hukum berdasarkan profesionalisme dan integritas.</p></div></section>
      <section className="section"><div className="container detail-grid"><div className="prose"><h2>Profesionalisme yang dibangun atas integritas.</h2><p>OOK MUFROHIM &amp; PARTNERS berkomitmen memberikan pelayanan hukum berdasarkan profesionalisme dan integritas.</p><p>Setiap kebutuhan hukum dipahami melalui konsultasi awal, analisis informasi dan dokumen yang relevan, pembahasan opsi, lalu pendampingan sesuai langkah yang disepakati.</p></div><aside className="detail-aside profile-aside"><Image className="profile-photo" src="/images/ook-mufrohim.png" alt="Ook Mufrohim, S.H., M.H., Managing Partner OOK MUFROHIM & PARTNERS" width={420} height={420} /><h2>Ook Mufrohim, <span className="profile-credentials">S.H., M.H.</span></h2><p>Managing Partner</p></aside></div></section>
      <section className="section section--cream"><div className="container"><Reveal className="section-heading"><p className="eyebrow">NILAI FIRMA</p><h2>Komunikasi yang jelas. Pendekatan yang cermat.</h2></Reveal><div className="trust-row"><div className="trust-item"><h3>Profesionalisme</h3><p>Menjalankan layanan dengan fokus pada kebutuhan hukum yang dibahas.</p></div><div className="trust-item"><h3>Integritas</h3><p>Menempatkan kejujuran dan tanggung jawab sebagai prinsip kerja.</p></div><div className="trust-item"><h3>Pendekatan personal</h3><p>Memahami konteks kebutuhan sebelum membahas opsi langkah hukum.</p></div></div></div></section>
    </>
  );
}
