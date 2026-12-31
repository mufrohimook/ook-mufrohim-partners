import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { BreadcrumbJsonLd, JsonLd, WebPageJsonLd } from "@/components/json-ld";
import { createMetadata } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { getPublishedProfessional } from "@/lib/public-workspace";

const fallbackMetadata: Metadata = createMetadata({ title: "Ook Mufrohim, S.H., M.H. | OOK MUFROHIM", description: "Profil Ook Mufrohim, Managing Partner OOK MUFROHIM & PARTNERS, termasuk pendidikan hukum, bidang yang dibahas, dan pendekatan pendampingannya." }, "/profesional/ook-mufrohim");
export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const person = await getPublishedProfessional("ook-mufrohim");
  return person ? createMetadata({ title: `${person.full_name} | OOK MUFROHIM`, description: person.bio.slice(0, 155) }, "/profesional/ook-mufrohim") : fallbackMetadata;
}

export default async function ProfessionalProfilePage() {
  const person = await getPublishedProfessional("ook-mufrohim");
  if (person) return <>
    <BreadcrumbJsonLd items={[{ name: "Beranda", href: "/" }, { name: "Tentang", href: "/tentang" }, { name: person.full_name, href: "/profesional/ook-mufrohim" }]} />
    <WebPageJsonLd type="ProfilePage" path="/profesional/ook-mufrohim" name={`${person.full_name} | ${SITE_NAME}`} description={person.bio.slice(0, 155)} />
    <JsonLd data={{ "@context": "https://schema.org", "@type": "Person", "@id": `${SITE_URL}/profesional/ook-mufrohim#person`, name: person.full_name, jobTitle: person.title, description: person.bio, image: person.image_url || `${SITE_URL}/images/ook-mufrohim.png`, worksFor: { "@id": `${SITE_URL}/#organization` }, url: `${SITE_URL}/profesional/ook-mufrohim` }} />
    <section className="page-hero"><div className="container"><p className="eyebrow">PROFIL PROFESIONAL</p><h1>{person.full_name}</h1><p>{person.title}</p></div></section>
    <section className="section"><div className="container detail-grid"><article className="prose"><h2>Profil</h2><p>{person.bio}</p>{person.expertise && <><h2>Keahlian</h2><p>{person.expertise}</p></>}{person.education && <><h2>Pendidikan</h2><p>{person.education}</p></>}<p>Untuk pertanyaan atau kebutuhan konsultasi, gunakan <Link href="/kontak">halaman kontak</Link>. Interaksi awal merupakan informasi umum, bukan nasihat hukum dan tidak membentuk hubungan advokat-klien.</p></article><aside className="detail-aside profile-aside"><Image className="profile-photo" src={person.image_url || "/images/ook-mufrohim.png"} alt={person.full_name} width={420} height={420} unoptimized /><h2>{person.full_name}</h2><p>{person.title}</p><Link className="button" href="/kontak">Hubungi firma</Link></aside></div></section>
  </>;
  return <>
    <BreadcrumbJsonLd items={[{ name: "Beranda", href: "/" }, { name: "Tentang", href: "/tentang" }, { name: "Ook Mufrohim", href: "/profesional/ook-mufrohim" }]} />
    <WebPageJsonLd type="ProfilePage" path="/profesional/ook-mufrohim" name={`Ook Mufrohim, S.H., M.H. | ${SITE_NAME}`} description="Profil Managing Partner OOK MUFROHIM & PARTNERS, pendidikan hukum, dan bidang yang dibahas." />
    <JsonLd data={{ "@context": "https://schema.org", "@type": "Person", "@id": `${SITE_URL}/profesional/ook-mufrohim#person`, name: "Ook Mufrohim, S.H., M.H.", jobTitle: "Managing Partner", description: "Managing Partner OOK MUFROHIM & PARTNERS, kantor hukum di Jakarta.", image: `${SITE_URL}/images/ook-mufrohim.png`, worksFor: { "@id": `${SITE_URL}/#organization` }, alumniOf: [{ "@type": "CollegeOrUniversity", name: "Universitas Negeri Semarang" }, { "@type": "CollegeOrUniversity", name: "Universitas Diponegoro" }], url: `${SITE_URL}/profesional/ook-mufrohim`, mainEntityOfPage: `${SITE_URL}/profesional/ook-mufrohim`, knowsAbout: ["Litigasi", "Hukum korporasi", "Sengketa perbankan dan lelang", "Kepailitan dan PKPU", "Hukum keluarga"] }} />
    <section className="page-hero"><div className="container"><p className="eyebrow">PROFIL PROFESIONAL</p><h1>Ook Mufrohim, <em>S.H., M.H.</em></h1><p>Managing Partner OOK MUFROHIM & PARTNERS, kantor hukum di Jakarta.</p></div></section>
    <section className="section"><div className="container detail-grid"><article className="prose">
      <h2>Profil</h2>
      <p>Ook Mufrohim, S.H., M.H. adalah Managing Partner OOK MUFROHIM & PARTNERS. Ia mendampingi individu, pelaku usaha, dan lembaga keuangan dalam sengketa perdata, pidana, sengketa perbankan dan lelang, kepailitan dan PKPU, serta hukum korporasi maupun hukum keluarga.</p>
      <p>Selama total enam tahun di dunia hukum, ia bekerja dalam dua peran: sebagai legal corporate yang menangani kebutuhan hukum perusahaan, dan sebagai lawyer yang mendampingi klien dalam penanganan sengketa maupun penyelesaian perkara. Dua peran itu membentuk cara kerjanya, yaitu melihat setiap persoalan hukum dari sisi bisnis maupun dari sisi perkara.</p>
      <p>Ia bekerja dengan prinsip bahwa klien berhak memahami posisi hukumnya serta tujuan dalam penanganan perkara. Pembahasan awal mencakup informasi yang tersedia, pilihan langkah, risiko, dan ruang lingkup yang mungkin diperlukan.</p>
      <h2>Pendidikan</h2><ul><li>Magister Hukum (M.H.), Universitas Diponegoro.</li><li>Sarjana Hukum (S.H.), Universitas Negeri Semarang.</li></ul>
      <h2>Fakta singkat</h2><dl><dt>Nama</dt><dd>Ook Mufrohim, S.H., M.H.</dd><dt>Jabatan</dt><dd>Managing Partner OOK MUFROHIM & PARTNERS</dd><dt>Lokasi firma</dt><dd>Jakarta Selatan dan Pringsewu, Lampung</dd><dt>Bidang yang dibahas</dt><dd>Litigasi, sengketa perdata dan pidana, perbankan dan lelang, kepailitan dan PKPU, hukum korporasi, serta hukum keluarga</dd><dt>Pendidikan</dt><dd>Magister Hukum, Universitas Diponegoro; Sarjana Hukum, Universitas Negeri Semarang</dd><dt>Kontak</dt><dd><a href="mailto:mufrohimook@gmail.com">mufrohimook@gmail.com</a> · <a href="https://wa.me/628592827391">WhatsApp 0859 2827 391</a></dd></dl>
      <p>Untuk pertanyaan atau kebutuhan konsultasi, gunakan <Link href="/kontak">halaman kontak</Link>. Interaksi awal merupakan informasi umum, bukan nasihat hukum dan tidak membentuk hubungan advokat-klien.</p>
    </article><aside className="detail-aside profile-aside"><Image className="profile-photo" src="/images/ook-mufrohim.png" alt="Ook Mufrohim, S.H., M.H., Managing Partner OOK MUFROHIM & PARTNERS" width={420} height={420} /><h2>Ook Mufrohim, S.H., M.H.</h2><p>Managing Partner</p><Link className="button" href="/kontak">Hubungi firma</Link></aside></div></section>
  </>;
}
