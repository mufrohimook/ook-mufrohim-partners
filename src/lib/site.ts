export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.ookmufrohim.com").replace(/\/$/, "");
export const SITE_NAME = "OOK MUFROHIM & PARTNERS";
export const SITE_DESCRIPTION = "Solusi hukum cepat, strategis, dan profesional untuk individu, perusahaan, investor, serta institusi di seluruh Indonesia.";

export const practiceAreas = [
  {
    slug: "litigasi",
    name: "Litigasi & Sengketa",
    shortName: "Litigation",
    summary: "Penanganan sengketa perdata, tanah, perusahaan, keluarga, sampai upaya hukum lanjutan.",
    details: ["Sengketa perdata dan tanah", "Sengketa perusahaan dan keluarga", "Upaya hukum lanjutan"],
    icon: "Scale",
  },
  {
    slug: "corporate",
    name: "Corporate & Business Law",
    shortName: "Corporate",
    summary: "Solusi hukum bagi pendirian dan pengelolaan usaha, kontrak, perizinan, dan transaksi bisnis.",
    details: ["Pendirian dan pengelolaan usaha", "Kontrak dan perizinan", "RUPS dan legal opinion"],
    icon: "Building2",
  },
  {
    slug: "debt-recovery",
    name: "Debt Recovery & Collection",
    shortName: "Debt Recovery",
    summary: "Pendampingan penagihan, negosiasi, restrukturisasi kredit, gugatan, serta eksekusi jaminan.",
    details: ["Somasi dan negosiasi", "Restrukturisasi kredit dan pemulihan piutang", "Gugatan dan eksekusi jaminan"],
    icon: "Landmark",
  },
  {
    slug: "employment",
    name: "Employment Law",
    shortName: "Employment",
    summary: "Informasi layanan ketenagakerjaan sebagaimana tercantum pada halaman layanan firma.",
    details: ["Ketenagakerjaan"],
    icon: "BriefcaseBusiness",
  },
  {
    slug: "intellectual-property",
    name: "Intellectual Property",
    shortName: "Intellectual Property",
    summary: "Informasi layanan kekayaan intelektual sebagaimana tercantum pada halaman layanan firma.",
    details: ["Kekayaan intelektual"],
    icon: "ShieldCheck",
  },
  {
    slug: "corporate-retainer",
    name: "Corporate Legal Retainer",
    shortName: "Legal Retainer",
    summary: "Layanan pendampingan hukum korporasi berkelanjutan sebagaimana tercantum pada halaman layanan firma.",
    details: ["Pendampingan hukum korporasi berkelanjutan"],
    icon: "FileText",
  },
  {
    slug: "perceraian-hukum-keluarga",
    name: "Perceraian & Hukum Keluarga",
    shortName: "Family Law",
    summary: "Pendampingan untuk gugatan cerai, hak asuh anak, nafkah, dan pembagian harta bersama.",
    details: ["Gugatan cerai", "Hak asuh anak dan nafkah", "Pembagian harta bersama"],
    icon: "Scale",
  },
] as const;

export type PracticeArea = (typeof practiceAreas)[number];

export const pageSeo = {
  home: { title: "Kantor Hukum Jakarta | OOK MUFROHIM & PARTNERS", description: "OOK MUFROHIM & PARTNERS memberikan solusi hukum untuk individu dan perusahaan di Indonesia. Kenali layanan firma dan mulai konsultasi hukum." },
  about: { title: "Tentang Firma Hukum | OOK MUFROHIM & PARTNERS", description: "Kenali OOK MUFROHIM & PARTNERS, firma hukum yang melayani individu dan perusahaan dengan pendekatan profesional dan strategis. Pelajari profil kami." },
  practices: { title: "Layanan Hukum | OOK MUFROHIM & PARTNERS", description: "Pelajari layanan litigasi, hukum korporasi, debt recovery, ketenagakerjaan, dan kekayaan intelektual dari OOK MUFROHIM & PARTNERS. Hubungi kami." },
  insight: { title: "Insight Hukum | OOK MUFROHIM & PARTNERS", description: "Baca insight hukum umum dari OOK MUFROHIM & PARTNERS tentang layanan dan isu hukum yang relevan. Temukan pembahasan dan mulai konsultasi awal." },
  contact: { title: "Konsultasi Hukum | OOK MUFROHIM & PARTNERS", description: "Sampaikan kebutuhan hukum Anda kepada OOK MUFROHIM & PARTNERS di Jakarta melalui formulir konsultasi awal. Pelajari langkah untuk menghubungi firma." },
} as const;
