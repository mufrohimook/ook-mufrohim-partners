import { MapPin } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { BreadcrumbJsonLd } from "@/components/json-ld";
import { metadata } from "@/lib/seo";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const generateMetadata = () => metadata.contact;

export default function ContactPage() {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";
  const enabled = isSupabaseConfigured && Boolean(siteKey && process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.TURNSTILE_SECRET_KEY && process.env.CONTACT_FORM_ENABLED === "true");
  return <>
    <BreadcrumbJsonLd items={[{ name: "Beranda", href: "/" }, { name: "Kontak", href: "/kontak" }]} />
    <section className="page-hero"><div className="container"><p className="eyebrow">KONTAK</p><h1>Mulai dari <em>percakapan awal.</em></h1><p>Bagikan ringkasan kebutuhan Anda agar firma dapat memahami konteks dan menanggapi permintaan konsultasi.</p></div></section>
    <section className="section"><div className="container detail-grid"><div><h2 style={{ fontFamily: "var(--serif)", fontWeight: 400, fontSize: 32 }}>Formulir konsultasi awal</h2><ContactForm enabled={enabled} siteKey={siteKey} /></div><aside className="detail-aside"><h2>OOK MUFROHIM & PARTNERS</h2><p><MapPin size={16} aria-hidden="true" /> Jakarta, Indonesia</p><p>Senin–Jumat · 09.00–18.00 WIB</p><p className="privacy-note">Interaksi awal tidak membentuk hubungan advokat-klien. Hindari mengirim dokumen atau informasi perkara yang bersifat rahasia.</p></aside></div></section>
  </>;
}
