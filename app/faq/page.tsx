import Link from "next/link";
import type { Metadata } from "next";
import { BreadcrumbJsonLd, FAQJsonLd } from "@/components/json-ld";
import { createMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = createMetadata({ title: "FAQ Hukum & Konsultasi | OOK MUFROHIM & PARTNERS", description: "Temukan jawaban umum tentang persiapan konsultasi, kredit macet, lelang, perceraian, hukum korporasi, dan retainer lawyer sebelum menghubungi firma." }, "/faq");

const questions = [
  { q: "Apa yang sebaiknya disiapkan sebelum konsultasi?", a: "Siapkan kronologi singkat, dokumen utama, surat atau pemberitahuan yang memuat tenggat, dan tujuan pembahasan. Hindari mengirim dokumen rahasia melalui formulir publik." },
  { q: "Apakah konsultasi awal membentuk hubungan advokat-klien?", a: "Tidak. Hubungan advokat-klien dan ruang lingkup pekerjaan dibahas melalui kesepakatan jasa hukum yang sesuai." },
  { q: "Apa yang perlu dilakukan setelah menerima somasi terkait kredit?", a: "Simpan surat dan bukti penerimaannya, catat tanggal atau tenggat, cocokkan tuntutan dengan dokumen, lalu minta penelaahan sebelum menyampaikan tanggapan." },
  { q: "Apakah restrukturisasi kredit otomatis menghapus kewajiban?", a: "Tidak. Perubahan syarat bergantung pada dokumen, persetujuan pihak terkait, kebijakan kreditur, dan ketentuan yang berlaku." },
  { q: "Dokumen apa yang diperiksa dalam sengketa lelang?", a: "Dokumen dapat meliputi hubungan utang, jaminan, pemberitahuan, pengumuman, dokumen objek, nilai limit, dan risalah lelang sesuai tahap proses." },
  { q: "Apa beda retainer lawyer dengan penugasan per perkara?", a: "Retainer mengatur pendampingan berkelanjutan dalam ruang lingkup tertulis; penugasan per perkara berfokus pada perkara atau pekerjaan tertentu." },
  { q: "Bagaimana membahas hak asuh, nafkah, dan harta bersama?", a: "Pembahasan mempertimbangkan dokumen, konteks keluarga, kebutuhan anak bila ada, dan aturan yang relevan. Penentuan untuk perkara tertentu memerlukan pemeriksaan fakta." },
  { q: "Apakah konsultasi menentukan hasil perkara?", a: "Tidak. Konsultasi membantu memahami informasi, opsi, dan risiko; hasil proses bergantung pada fakta, bukti, pihak terkait, dan forum berwenang." },
];

export default function FAQPage() {
  return <>
    <BreadcrumbJsonLd items={[{ name: "Beranda", href: "/" }, { name: "FAQ", href: "/faq" }]} />
    <FAQJsonLd items={questions.map(({ q, a }) => ({ question: q, answer: a }))} id={`${SITE_URL}/faq#faq`} />
    <section className="page-hero"><div className="container"><p className="eyebrow">PERTANYAAN UMUM</p><h1>Informasi <em>konsultasi hukum.</em></h1><p>Jawaban ringkas mengenai persiapan konsultasi dan ruang lingkup layanan firma.</p></div></section>
    <section className="section"><div className="container prose faq-page"><div className="faq-list">{questions.map(({ q, a }) => <details className="faq-item" key={q}><summary>{q}</summary><p>{a}</p></details>)}</div><h2>Halaman layanan</h2><ul><li><Link href="/bidang-praktik/kredit-macet">Kredit macet</Link></li><li><Link href="/bidang-praktik/lelang">Sengketa lelang</Link></li><li><Link href="/bidang-praktik/perceraian-hukum-keluarga">Perceraian dan hukum keluarga</Link></li><li><Link href="/bidang-praktik/corporate-retainer">Corporate legal retainer</Link></li><li><Link href="/bidang-praktik/litigasi">Litigasi</Link></li><li><Link href="/bidang-praktik/corporate">Hukum korporasi</Link></li><li><Link href="/bidang-praktik/debt-recovery">Debt recovery</Link></li></ul><p><Link href="/kontak">Hubungi firma</Link> untuk menyampaikan ringkasan kebutuhan. Informasi pada halaman ini bersifat umum, bukan nasihat hukum.</p></div></section>
  </>;
}
