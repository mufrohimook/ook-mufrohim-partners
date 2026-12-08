import Link from "next/link";
import { ArrowRight, LockKeyhole, MapPin, Scale } from "lucide-react";
import { metadata } from "@/lib/seo";
import { practiceAreas } from "@/lib/site";
import { getPublishedInsights } from "@/lib/insights";
import { getPublicStats } from "@/lib/insights";
import { ServiceCard } from "@/components/service-card";
import { Reveal } from "@/components/reveal";
import { StatStrip } from "@/components/stat-strip";

export const generateMetadata = () => metadata.home;

export default async function HomePage() {
  const [recentInsights, stats] = await Promise.all([getPublishedInsights(3), getPublicStats()]);
  return (
    <>
      <section className="hero">
        <div className="container hero-content">
          <p className="hero-kicker">JAKARTA · INDONESIA</p>
          <h1><span>Kepastian Hukum,</span><span><em>Kepercayaan Anda.</em></span></h1>
          <p className="hero-copy">Pendampingan litigasi perdata, sengketa tanah, hukum korporasi, penagihan utang, dan eksekusi jaminan untuk individu serta pelaku usaha.</p>
          <div className="hero-actions"><Link className="button" href="/kontak">Konsultasi Awal <ArrowRight size={17} /></Link><Link className="button button--outline" href="/bidang-praktik">Jelajahi Bidang Praktik</Link></div>
          <div className="hero-note"><span>Profesionalisme dan integritas</span><span>Menjangkau seluruh Indonesia</span></div>
        </div>
      </section>

      <StatStrip stats={stats} />

      <section className="section" aria-labelledby="practice-heading">
        <div className="container">
          <Reveal className="section-heading"><p className="eyebrow">BIDANG PRAKTIK</p><h2 id="practice-heading">Solusi hukum untuk kebutuhan yang beragam.</h2><p>Pelajari cakupan layanan firma berdasarkan bidang praktik yang tersedia.</p></Reveal>
          <div className="service-grid">{practiceAreas.map((area, index) => <ServiceCard key={area.slug} area={area} index={index} />)}</div>
        </div>
      </section>

      <section className="section section--navy">
        <div className="container">
          <Reveal className="section-heading"><p className="eyebrow">CARA KAMI BEKERJA</p><h2>Pendekatan yang terstruktur, dari awal hingga tindak lanjut.</h2></Reveal>
          <div className="process-grid">
            {[["01", "Konsultasi Awal", "Memahami kebutuhan hukum dan tujuan yang ingin dicapai."], ["02", "Analisis", "Mempelajari informasi dan dokumen yang relevan."], ["03", "Strategi", "Menyusun opsi langkah hukum untuk dibahas bersama."], ["04", "Pendampingan", "Melaksanakan langkah yang disepakati dan memberi pembaruan."]].map(([number, title, text]) => <Reveal className="process-card" key={number}><span>{number}</span><h3>{title}</h3><p>{text}</p></Reveal>)}
          </div>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <Reveal className="section-heading"><p className="eyebrow">PRINSIP KERJA</p><h2>Relasi profesional yang dibangun dengan kejelasan.</h2></Reveal>
          <div className="trust-row">
            <div className="trust-item"><LockKeyhole size={20} aria-hidden="true" /><h3>Kerahasiaan</h3><p>Informasi awal diminta secukupnya untuk memahami kebutuhan konsultasi.</p></div>
            <div className="trust-item"><Scale size={20} aria-hidden="true" /><h3>Integritas</h3><p>Pendekatan hukum berlandaskan profesionalisme dan integritas.</p></div>
            <div className="trust-item"><MapPin size={20} aria-hidden="true" /><h3>Cakupan Indonesia</h3><p>Melayani individu, perusahaan, investor, serta institusi di seluruh Indonesia.</p></div>
          </div>
        </div>
      </section>

      {recentInsights.length > 0 && <section className="section"><div className="container"><Reveal className="section-heading"><p className="eyebrow">INSIGHT TERBARU</p><h2>Pembahasan hukum untuk menambah pemahaman.</h2></Reveal><div className="insight-grid">{recentInsights.map((post) => <article className="insight-card" key={post.id}><p className="eyebrow">{post.category}</p><h2>{post.title}</h2><p>{post.summary}</p><Link className="text-link" href={`/insight/${post.slug}`}>Baca insight <ArrowRight size={16} /></Link></article>)}</div><p style={{ marginTop: 26 }}><Link className="text-link" href="/insight">Semua insight <ArrowRight size={16} /></Link></p></div></section>}

      <section className="section"><div className="container"><div className="cta-band"><div><p className="eyebrow">MARI BICARAKAN KEBUTUHAN ANDA</p><h2>Mulai dengan percakapan awal yang terarah.</h2><p>Informasi umum di situs ini bukan nasihat hukum dan tidak membentuk hubungan advokat-klien.</p></div><Link className="button" href="/kontak">Hubungi Kami <ArrowRight size={17} /></Link></div></div></section>
    </>
  );
}
