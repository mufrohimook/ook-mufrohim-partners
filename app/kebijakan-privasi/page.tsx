import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kebijakan Privasi | OOK MUFROHIM & PARTNERS",
  description: "Prinsip awal penanganan informasi konsultasi. Formulir belum aktif sampai pengelola menetapkan proses dan masa simpan data.",
  alternates: { canonical: "https://www.ookmufrohim.com/kebijakan-privasi" },
  robots: { index: false, follow: true },
};

export default function PrivacyPage() {
  return <section className="section"><div className="container page-intro"><p className="eyebrow">PRIVASI</p><h1>Kebijakan Privasi</h1><div className="prose"><p>Halaman ini menjelaskan prinsip awal penanganan informasi yang dikirim melalui formulir konsultasi. Formulir tidak akan aktif sebelum pengelola situs menetapkan saluran penerimaan, masa simpan, akses internal, dan proses pemenuhan hak subjek data.</p><h2>Informasi yang diminta</h2><p>Jika formulir diaktifkan, informasi yang diminta dibatasi pada nama, email, nomor telepon opsional, bidang kebutuhan, dan ringkasan singkat agar permintaan awal dapat ditanggapi. Jangan mengirim nomor identitas, nomor perkara, dokumen, kata sandi, atau rincian rahasia.</p><h2>Tujuan dan pengelolaan</h2><p>Informasi hanya dimaksudkan untuk menanggapi permintaan konsultasi. Detail masa simpan, pengendali data, dan kanal permintaan terkait data harus dikonfirmasi oleh pengelola sebelum pengumpulan informasi diaktifkan.</p><p>Kontak awal bukan nasihat hukum dan tidak membentuk hubungan advokat-klien. Jangan mengirim informasi rahasia sebelum ada pengaturan yang sesuai.</p></div></div></section>;
}
