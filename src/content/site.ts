import {
  Building2,
  FileCheck2,
  Gavel,
  Handshake,
  Landmark,
  LockKeyhole,
  MessageSquareText,
  Scale,
} from "lucide-react";

export const firmProfile = {
  name: "OOK MUFROHIM & PARTNERS",
  tagline: "Counsel You Can Trust",
  description: "OOK MUFROHIM & PARTNERS adalah kantor hukum di Jakarta. Kami mendampingi individu, pelaku usaha, dan lembaga keuangan dalam sengketa perdata, perceraian, perbankan dan lelang, kepailitan dan PKPU, serta kontrak dan hukum korporasi.",
  about: "Kami bekerja dengan prinsip bahwa klien berhak memahami posisi hukumnya. Sebelum menyusun gugatan, jawaban, atau tanggapan atas somasi, kami menjelaskan pilihan langkah, risikonya, serta perkiraan biaya dan waktu berdasarkan informasi yang tersedia.",
  serviceScope: "Layanan kami mencakup non-litigasi, litigasi di pengadilan, mediasi dan negosiasi, serta penyusunan dan peninjauan kontrak dan dokumen hukum lainnya.",
  email: "mufrohimook@gmail.com",
  whatsapp: "0859 2827 391",
  whatsappHref: "628592827391",
  addressPrimary: "Jl Gedondong No 22, Jagakarsa, Jakarta Selatan, DKI Jakarta",
  addressSecondary: "Pringsewu, Lampung",
  city: "Jakarta, Indonesia",
  hours: "Senin–Jumat · 09.00–18.00 WIB",
} as const;

export const ownerDataNeeded = {
  fullAddress: "[DATA DIBUTUHKAN: alamat kantor lengkap]",
  telephone: "[DATA DIBUTUHKAN: nomor telepon kantor]",
  whatsapp: "[DATA DIBUTUHKAN: nomor WhatsApp kantor]",
  attorneys: "[DATA DIBUTUHKAN: nama, gelar, pendidikan, profil, dan keanggotaan advokat yang disetujui untuk dipublikasikan]",
  foundingYear: "[DATA DIBUTUHKAN: tahun berdiri, bila ingin dicantumkan]",
  officialProfiles: "[DATA DIBUTUHKAN: tautan profil resmi firma dan advokat]",
} as const;

export const principles = [
  { title: "Jujur tentang peluang", description: "Membahas kekuatan dan keterbatasan informasi perkara tanpa menjanjikan hasil.", icon: Scale },
  { title: "Berbasis bukti", description: "Menyusun langkah dari dokumen, kronologi, dan ketentuan yang relevan.", icon: FileCheck2 },
  { title: "Kerahasiaan profesional", description: "Informasi awal diminta secukupnya. Hindari mengirim dokumen rahasia melalui formulir publik.", icon: LockKeyhole },
  { title: "Komunikasi jelas", description: "Menyepakati ruang lingkup dan cara pembaruan sejak awal pendampingan.", icon: MessageSquareText },
] as const;

export const homePractices = [
  {
    title: "Litigasi Perdata",
    description: "Pendampingan sengketa perdata, tanah, properti, perusahaan, dan keluarga di berbagai tingkat peradilan.",
    icon: Gavel,
    scope: ["Wanprestasi dan perbuatan melawan hukum", "Sengketa tanah, properti, dan waris", "Penyusunan gugatan, jawaban, dan upaya hukum"],
    documents: "Perjanjian atau bukti hubungan hukum, bukti pembayaran, korespondensi, dan surat yang relevan.",
  },
  {
    title: "Perbankan, Lelang & Eksekusi",
    description: "Kajian dan pendampingan atas sengketa kredit, penjualan agunan, dan pelaksanaan eksekusi.",
    icon: Landmark,
    scope: ["Penelaahan dokumen kredit dan jaminan", "Sengketa lelang dan eksekusi", "Negosiasi restrukturisasi dan penyelesaian kredit"],
    documents: "Perjanjian kredit, dokumen jaminan, pemberitahuan lelang, surat peringatan, dan korespondensi.",
  },
  {
    title: "Kepailitan & PKPU",
    description: "Pendampingan bagi debitur maupun kreditur dalam proses kepailitan dan penundaan kewajiban pembayaran utang.",
    icon: Scale,
    scope: ["Permohonan dan tanggapan PKPU atau pailit", "Pendaftaran dan verifikasi tagihan", "Pembahasan rencana perdamaian"],
    documents: "Bukti tagihan, daftar kreditur dan nilai tagihan, laporan yang relevan, serta surat penagihan.",
  },
  {
    title: "Korporasi & Kontrak",
    description: "Dukungan hukum untuk dokumen usaha, kontrak, tata kelola, dan transaksi bisnis.",
    icon: Building2,
    scope: ["Penyusunan dan peninjauan kontrak", "Dokumen perusahaan dan perubahan korporasi", "Pendapat hukum dan uji tuntas sesuai ruang lingkup"],
    documents: "Draf perjanjian atau dokumen perusahaan, akta terkait, dan keterangan tujuan transaksi.",
  },
  {
    title: "Somasi & Mediasi",
    description: "Penyusunan tanggapan dan fasilitasi pembahasan penyelesaian sebelum atau di luar proses pengadilan.",
    icon: Handshake,
    scope: ["Penelaahan dan penyusunan surat somasi", "Tanggapan atas somasi yang diterima", "Persiapan mediasi dan dokumen perdamaian"],
    documents: "Perjanjian, bukti kewajiban, dan korespondensi antara para pihak.",
  },
  {
    title: "Perceraian & Hukum Keluarga",
    description: "Pendampingan untuk gugatan cerai, hak asuh anak, nafkah, dan harta bersama.",
    icon: Scale,
    scope: ["Penyusunan dan pendampingan gugatan cerai", "Pembahasan hak asuh anak dan nafkah", "Pembagian harta bersama sesuai konteks perkara"],
    documents: "Dokumen perkawinan, identitas para pihak, dokumen anak bila relevan, serta bukti yang mendukung kebutuhan konsultasi.",
  },
] as const;

export const matterExamples = [
  { title: "Sengketa lelang hak tanggungan", situation: "Pemilik agunan mempertanyakan pemberitahuan, proses, atau nilai limit lelang.", approach: "Menelaah urutan dokumen kredit, surat peringatan, pengumuman, dan risalah lelang untuk memetakan opsi yang dapat dibahas." },
  { title: "Eksekusi dan hak pihak ketiga", situation: "Pihak yang tidak terlibat dalam perkara menghadapi eksekusi atas aset yang diklaim sebagai miliknya.", approach: "Memeriksa dasar hak dan dokumen terkait sebelum menentukan langkah yang dapat ditempuh." },
  { title: "Wanprestasi dalam transaksi properti", situation: "Para pihak berbeda pendapat mengenai kewajiban pembayaran atau kelanjutan proses jual beli.", approach: "Menguraikan kewajiban dalam perjanjian, kronologi, bukti pembayaran, dan opsi penyelesaian." },
  { title: "Tagihan usaha dan PKPU", situation: "Tagihan usaha tidak dibayar atau perusahaan menerima permohonan PKPU.", approach: "Meninjau bukti tagihan dan tenggat, lalu menyiapkan langkah yang sesuai dengan posisi para pihak." },
  { title: "Sengketa waris", situation: "Ahli waris memiliki perbedaan pandangan mengenai pembagian harta.", approach: "Menyusun kronologi dan dokumen pendukung untuk membahas opsi musyawarah maupun jalur peradilan." },
  { title: "Pengembalian dana usaha", situation: "Dana yang ditempatkan dalam kerja sama usaha belum dikembalikan sesuai kesepakatan.", approach: "Menelaah perjanjian dan bukti transaksi, serta membahas korespondensi, negosiasi, atau langkah hukum yang relevan." },
] as const;

export const consultationSteps = [
  { title: "Ajukan permintaan", description: "Gunakan formulir konsultasi untuk menyampaikan ringkasan awal kebutuhan hukum." },
  { title: "Tinjauan awal", description: "Informasi awal ditinjau untuk memahami konteks dan memeriksa kemungkinan benturan kepentingan." },
  { title: "Sesi konsultasi", description: "Pilihan langkah, perkiraan waktu, dan biaya dibahas berdasarkan informasi yang tersedia." },
  { title: "Kesepakatan layanan", description: "Jika dilanjutkan, ruang lingkup pekerjaan dan biaya dituangkan dalam dokumen jasa hukum." },
] as const;

export const faqItems = [
  { question: "Apa yang perlu disiapkan sebelum konsultasi?", answer: "Siapkan kronologi singkat, dokumen utama yang relevan, surat atau pemberitahuan dengan tenggat, serta tujuan yang ingin dibahas. Jangan kirim dokumen yang memuat data sensitif melalui formulir publik." },
  { question: "Apakah konsultasi awal langsung membentuk hubungan advokat-klien?", answer: "Tidak. Hubungan advokat-klien dan ruang lingkup pekerjaan baru dibahas melalui kesepakatan jasa hukum yang sesuai." },
  { question: "Bagaimana biaya jasa hukum dijelaskan?", answer: "Ruang lingkup dan biaya dibahas sebelum pekerjaan dimulai dan dituangkan dalam kesepakatan tertulis." },
  { question: "Apakah saya harus melanjutkan jasa hukum setelah konsultasi?", answer: "Tidak. Konsultasi awal digunakan untuk memahami kebutuhan dan membahas pilihan; keputusan untuk melanjutkan berada pada Anda." },
  { question: "Apakah konsultasi dapat dilakukan secara daring?", answer: "Permintaan konsultasi daring dapat disampaikan melalui formulir. Ketersediaan dan pengaturannya akan dibahas saat tanggapan awal." },
  { question: "Berapa lama proses konsultasi?", answer: "Durasi bergantung pada kompleksitas pertanyaan dan dokumen yang perlu ditinjau. Perkiraan waktu dibahas setelah kebutuhan awal dipahami." },
] as const;
