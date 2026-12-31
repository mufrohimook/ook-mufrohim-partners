import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock3,
  Mail,
  MapPin,
  Scale,
  ShieldCheck,
} from "lucide-react";
import type { InsightPreview } from "@/lib/types";
import { Reveal } from "@/components/reveal";
import { HomeIcon } from "@/components/home-icon";
import { ScalesOrnament } from "@/components/scales-ornament";
import { consultationSteps, faqItems, firmProfile, homePractices, principles } from "@/content/site";
import { getPublishedExperiences, getPublishedProfessionals, getPublicSettings } from "@/lib/public-workspace";

const photoBlur = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 5'%3E%3C/svg%3E";

export function HomeHero() {
  return (
    <section className="hero" aria-labelledby="home-heading">
      <div className="hero-image" aria-hidden="true"><Image src="/images/legal-gavel.jpg" alt="" fill sizes="100vw" priority placeholder="blur" blurDataURL={photoBlur} /></div>
      <ScalesOrnament />
      <div className="container hero-content">
        <h1 id="home-heading"><span>Hak Anda dibela</span><span><em>dengan strategi yang terukur.</em></span></h1>
        <p className="hero-copy">Pendampingan litigasi perdata, sengketa perbankan dan lelang, kepailitan dan PKPU, serta hukum korporasi untuk individu, pelaku usaha, dan lembaga keuangan.</p>
        <div className="hero-actions"><Link className="button" href="/kontak">Jadwalkan konsultasi <ArrowRight size={16} aria-hidden="true" /></Link><Link className="button button--outline" href="#bidang-praktik">Lihat bidang praktik <ArrowUpRight size={16} aria-hidden="true" /></Link></div>
        <div className="hero-note"><span>Profesionalisme dan integritas</span><span>Komunikasi yang jelas</span><span>Menjangkau seluruh Indonesia</span></div>
      </div>
      <a className="hero-scroll" href="#tentang"><ArrowDown size={13} aria-hidden="true" /> Jelajahi</a>
    </section>
  );
}
export function KeywordStrip() {
  const items = ["Litigasi Perdata", "Perbankan & Lelang", "Kepailitan & PKPU", "Korporasi & Kontrak", "Somasi & Mediasi"];
  return <div className="keyword-strip" aria-label="Ruang lingkup layanan"><div className="keyword-track" aria-hidden="true">{[...items, ...items].map((item, index) => <span key={`${item}-${index}`}>{item}</span>)}</div><p className="sr-only">Litigasi perdata, perbankan dan lelang, kepailitan dan PKPU, korporasi dan kontrak, somasi dan mediasi.</p></div>;
}

export function HomeAbout() {
  return (
    <section className="section section--cream" id="tentang" aria-labelledby="about-heading">
      <div className="container">
        <div className="split-layout">
          <Reveal className="about-copy">
            <p className="eyebrow">01 · TENTANG FIRMA</p>
            <h2 className="sr-only" id="about-heading">Tentang OOK MUFROHIM &amp; PARTNERS</h2>
            <p>{firmProfile.description}</p>
            <p>{firmProfile.about}</p>
            <p>{firmProfile.serviceScope}</p>
            <Link className="text-link" href="/tentang">Kenali firma lebih lanjut <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </Reveal>
          <Reveal className="about-visual" delay={0.08}>
            <Image className="about-visual-photo" src="/images/courthouse-columns.jpg" alt="Bangunan klasik berkolom di Munich, Jerman, sebagai foto ilustrasi arsitektur hukum." fill sizes="(max-width: 760px) 100vw, 52vw" placeholder="blur" blurDataURL={photoBlur} />
            <p className="about-visual-caption">Foto ilustrasi · bangunan berkolom di Munich, Jerman</p>
          </Reveal>
        </div>
        <div className="principle-grid">
        {principles.map(({ title, description, icon }) => <Reveal className="principle-card" key={title}><HomeIcon icon={icon} /><h3>{title}</h3><p>{description}</p></Reveal>)}
        </div>
        <blockquote className="quote-panel">Klien berhak memahami pilihan, risiko, dan batasan dari setiap langkah hukum.</blockquote>
      </div>
    </section>
  );
}

export function HomePractices() {
  return (
    <section className="section" id="bidang-praktik" aria-labelledby="practice-heading">
      <div className="container">
        <Reveal className="section-heading"><p className="eyebrow">02 · BIDANG PRAKTIK</p><h2 id="practice-heading">Pendampingan pada perkara dan kebutuhan usaha.</h2><p>Ruang lingkup awal akan disesuaikan setelah konteks, dokumen, dan tujuan Anda dipahami.</p></Reveal>
        <div className="service-grid">
          {homePractices.map(({ title, description, icon, scope, documents }, index) => (
            <Reveal className="service-card-wrap" delay={index * 0.04} key={title}>
              <details className="service-card practice-disclosure">
                <summary className="practice-summary">
                  <span className="service-icon"><HomeIcon icon={icon} size={22} strokeWidth={1.5} /></span>
                  <span className="eyebrow">0{index + 1}</span>
                  <span className="practice-card-title">{title}</span>
                  <span className="practice-card-description">{description}</span>
                  <span className="text-link">Lihat cakupan <ArrowUpRight size={16} aria-hidden="true" /></span>
                </summary>
                <div className="practice-drawer">
                  <h4>Ruang lingkup yang dapat dibahas</h4>
                  <ul>{scope.map((item) => <li key={item}><Check size={14} aria-hidden="true" />{item}</li>)}</ul>
                  <p><strong>Dokumen awal:</strong> {documents}</p>
                  <Link className="button button--small" href="/kontak">Konsultasikan kebutuhan <ArrowRight size={14} aria-hidden="true" /></Link>
                </div>
              </details>
            </Reveal>
          ))}
        </div>
        <p className="practice-overview-link"><Link className="text-link" href="/bidang-praktik">Lihat seluruh layanan <ArrowRight size={16} aria-hidden="true" /></Link></p>
      </div>
    </section>
  );
}

export async function HomeExperience() {
  const published = await getPublishedExperiences();
  return (
    <section className="section section--cream" id="pengalaman" aria-labelledby="experience-heading">
      <div className="container">
        <Reveal className="section-heading"><p className="eyebrow">03 · RUANG LINGKUP PERKARA</p><h2 id="experience-heading">Persoalan hukum membutuhkan pembacaan konteks.</h2><p>Berikut contoh situasi yang dapat menjadi ruang lingkup pembahasan dalam konsultasi awal.</p></Reveal>
        <p className="confidential-note">Nama klien dan identitas para pihak tidak dicantumkan. Contoh ini bukan janji hasil atau penilaian atas perkara tertentu.</p>
        <div className="experience-grid">{published.map((matter, index) => <Reveal className="experience-card" key={matter.id} delay={(index % 2) * 0.05}><p className="eyebrow">{String(index + 1).padStart(2, "0")} · {matter.legal_area}{matter.year ? ` · ${matter.year}` : ""}</p><h3>{matter.title}</h3><p>{matter.description}</p></Reveal>)}</div>
      </div>
    </section>
  );
}

export function HomeProcess() {
  return (
    <section className="section section--navy" id="cara-kerja" aria-labelledby="process-heading">
      <div className="container">
        <Reveal className="section-heading"><p className="eyebrow">04 · PROSES KONSULTASI</p><h2 id="process-heading">Langkah yang dibahas sejak awal.</h2><p>Informasi dan dokumen awal membantu menentukan topik konsultasi. Hindari mengirim data sensitif melalui kanal publik.</p></Reveal>
        <div className="process-grid">{consultationSteps.map((step, index) => <Reveal className="process-card" key={step.title}><span>0{index + 1}</span><h3>{step.title}</h3><p>{step.description}</p></Reveal>)}</div>
      </div>
    </section>
  );
}

export async function HomeProfessionals() {
  const professionals = await getPublishedProfessionals();
  return (
    <section className="section" id="profesional" aria-labelledby="professional-heading">
      <div className="container">
        <Reveal className="section-heading"><p className="eyebrow">05 · PROFESIONAL</p><h2 id="professional-heading">Pendampingan oleh tim hukum.</h2><p>Mengenal profesional yang mendampingi kebutuhan hukum firma.</p></Reveal>
        {professionals.length ? professionals.map((person) => <Reveal className="professional-card" key={person.id}>
          <div className="professional-avatar">{person.image_url?.startsWith("/") ? <Image src={person.image_url} alt={person.full_name} fill sizes="(max-width: 760px) 140px, 200px" /> : <span aria-hidden="true">{person.full_name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("")}</span>}</div>
          <div className="professional-bio"><p className="eyebrow">{person.title || "PROFESIONAL"}</p><h3>{person.full_name}</h3><p>{person.bio}</p>{person.expertise && <><h4>Keahlian</h4><p>{person.expertise}</p></>}{person.education && <><h4>Pendidikan</h4><p>{person.education}</p></>}</div>
        </Reveal>) : <Reveal className="professional-card">
          <div className="professional-avatar"><Image src="/images/ook-mufrohim.png" alt="Ook Mufrohim, S.H., M.H., Managing Partner OOK MUFROHIM & PARTNERS" fill sizes="(max-width: 760px) 140px, 200px" /></div>
          <div className="professional-bio"><p className="eyebrow">MANAGING PARTNER</p><h3>Ook Mufrohim, <span className="profile-credentials">S.H., M.H.</span></h3><p>Ook Mufrohim, S.H., M.H. adalah Managing Partner OOK MUFROHIM &amp; PARTNERS, kantor hukum di Jakarta yang mendampingi individu, pelaku usaha, dan lembaga keuangan dalam sengketa perdata, pidana, sengketa perbankan dan lelang, kepailitan dan PKPU, serta hukum korporasi maupun hukum keluarga.</p><p>Selama total enam tahun di dunia hukum, ia bekerja dalam dua peran: sebagai legal corporate yang menangani kebutuhan hukum perusahaan, dan sebagai lawyer yang mendampingi klien dalam penanganan sengketa maupun penyelesaian perkara. Dua peran itu membentuk cara kerjanya, yaitu melihat setiap persoalan hukum dari sisi bisnis maupun dari sisi perkara.</p><p>Ia menempuh pendidikan hukum di Universitas Negeri Semarang untuk jenjang Sarjana Hukum, dan di Universitas Diponegoro untuk jenjang Magister Hukum.</p><p>Ia bekerja dengan prinsip bahwa klien berhak memahami posisi hukumnya, serta tujuan dalam penanganan perkara.</p><h4>Pendidikan</h4><ul><li>Magister Hukum (M.H.), Universitas Diponegoro</li><li>Sarjana Hukum (S.H.), Universitas Negeri Semarang</li></ul></div>
        </Reveal>}
      </div>
    </section>
  );
}

export function HomeInsights({ insights }: { insights: InsightPreview[] }) {
  return (
    <section className="section section--cream" id="insight" aria-labelledby="insight-heading">
      <div className="container">
        <Reveal className="section-heading"><p className="eyebrow">06 · INSIGHT</p><h2 id="insight-heading">Pembahasan hukum yang informatif.</h2><p>Artikel yang terbit dimuat dari pengelolaan Insight. Konten bersifat umum dan bukan nasihat hukum untuk perkara tertentu.</p></Reveal>
        {insights.length ? <div className="insight-grid">{insights.slice(0, 3).map((post) => <article className="insight-card" key={post.id}><p className="eyebrow">{post.category}</p><h3>{post.title}</h3><p>{post.summary}</p><Link className="text-link" href={`/insight/${post.slug}`}>Baca insight <ArrowRight size={16} aria-hidden="true" /></Link></article>)}</div> : <div className="insight-empty"><Scale size={26} aria-hidden="true" /><p>Artikel Insight akan tampil di sini setelah diterbitkan.</p></div>}
        <p className="practice-overview-link"><Link className="text-link" href="/insight">Jelajahi Insight <ArrowRight size={16} aria-hidden="true" /></Link></p>
      </div>
    </section>
  );
}

export function HomeFaq() {
  return (
    <section className="section" id="faq" aria-labelledby="faq-heading">
      <div className="container faq-layout">
        <Reveal className="section-heading"><p className="eyebrow">07 · PERTANYAAN UMUM</p><h2 id="faq-heading">Sebelum menghubungi firma.</h2><p>Jawaban berikut bersifat umum. Rekomendasi untuk perkara tertentu memerlukan pemahaman konteks dan dokumen yang sesuai.</p></Reveal>
        <div className="faq-list">{faqItems.map((item) => <details className="faq-item" key={item.question}><summary>{item.question}<span aria-hidden="true">+</span></summary><p>{item.answer}</p></details>)}</div>
      </div>
    </section>
  );
}

export async function HomeContact() {
  const settings = await getPublicSettings();
  const email = settings.email || firmProfile.email;
  const whatsapp = settings.whatsapp || firmProfile.whatsapp;
  const whatsappHref = settings.whatsapp_href || firmProfile.whatsappHref;
  return (
    <section className="section section--cream" id="konsultasi" aria-labelledby="consultation-heading">
      <div className="container">
        <div className="consultation-panel">
          <div className="consultation-copy">
            <p className="eyebrow">08 · KONSULTASI</p>
            <h2 id="consultation-heading">Mulai dengan ringkasan yang aman.</h2>
            <p>Sampaikan kebutuhan awal tanpa melampirkan dokumen rahasia atau data sensitif. Informasi yang diperlukan untuk konsultasi dapat dibahas kemudian melalui kanal yang sesuai.</p>
            <ul className="consultation-checklist"><li><Check size={16} aria-hidden="true" />Kronologi singkat dan tujuan konsultasi</li><li><Check size={16} aria-hidden="true" />Surat atau tenggat waktu yang perlu diperhatikan</li><li><Check size={16} aria-hidden="true" />Dokumen utama untuk ditinjau pada sesi yang disepakati</li></ul>
            <p className="privacy-note">Interaksi awal bukan nasihat hukum dan tidak membentuk hubungan advokat-klien.</p>
            <Link className="button" href="/kontak">Buka formulir konsultasi <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <aside className="contact-card" id="kontak" aria-label="Informasi kontak firma">
            <span className="contact-card-icon"><ShieldCheck size={23} aria-hidden="true" /></span>
            <h3>Informasi firma</h3>
            <p><MapPin size={16} aria-hidden="true" />{settings.address_primary || firmProfile.addressPrimary}</p>
            <p><MapPin size={16} aria-hidden="true" />{settings.address_secondary || firmProfile.addressSecondary}</p>
            <p><Clock3 size={16} aria-hidden="true" />{settings.hours || firmProfile.hours}</p>
            <p><Mail size={16} aria-hidden="true" /><a href={`mailto:${email}`}>{email}</a></p>
            <p><span aria-hidden="true">◉</span><a href={`https://wa.me/${whatsappHref}`}>WhatsApp: {whatsapp}</a></p>
            {(["instagram", "linkedin", "facebook"] as const).some((key) => settings[key]) && <p className="contact-socials">{(["instagram", "linkedin", "facebook"] as const).map((key) => settings[key] ? <a key={key} href={settings[key]} target="_blank" rel="noreferrer">{key === "instagram" ? "Instagram" : key === "linkedin" ? "LinkedIn" : "Facebook"}</a> : null)}</p>}
          </aside>
        </div>
      </div>
    </section>
  );
}
