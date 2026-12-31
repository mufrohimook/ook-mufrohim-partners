import { MapPin } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { BreadcrumbJsonLd, WebPageJsonLd } from "@/components/json-ld";
import { metadata } from "@/lib/seo";
import { getPageMetadata } from "@/lib/public-workspace";
import { getPublicSettings } from "@/lib/public-workspace";
import { firmProfile } from "@/content/site";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { runtimeEnv } from "@/lib/env";

export const generateMetadata = () => getPageMetadata("contact", metadata.contact);
export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const settings = await getPublicSettings();
  const email = settings.email || firmProfile.email;
  const whatsapp = settings.whatsapp || firmProfile.whatsapp;
  const whatsappHref = settings.whatsapp_href || firmProfile.whatsappHref;
  const siteKey = runtimeEnv.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";
  const enabled = isSupabaseConfigured && runtimeEnv.CONTACT_FORM_ENABLED === "true";
  return <>
    <BreadcrumbJsonLd items={[{ name: "Beranda", href: "/" }, { name: "Kontak", href: "/kontak" }]} />
    <WebPageJsonLd type="ContactPage" path="/kontak" name="Kontak dan Konsultasi Hukum" description="Alamat kantor, email, WhatsApp, jam kerja, dan formulir konsultasi awal OOK MUFROHIM & PARTNERS." />
    <section className="page-hero"><div className="container"><p className="eyebrow">KONTAK</p><h1>Mulai dari <em>percakapan awal.</em></h1><p>Bagikan ringkasan kebutuhan Anda agar firma dapat memahami konteks dan menanggapi permintaan konsultasi.</p></div></section>
    <section className="section"><div className="container detail-grid"><div><h2 style={{ fontFamily: "var(--serif)", fontWeight: 400, fontSize: 32 }}>Formulir konsultasi awal</h2><ContactForm enabled={enabled} siteKey={siteKey} /></div><aside className="detail-aside"><h2>{settings.name || "OOK MUFROHIM & PARTNERS"}</h2><p><MapPin size={16} aria-hidden="true" /> {settings.address_primary || firmProfile.addressPrimary}</p><p><MapPin size={16} aria-hidden="true" /> {settings.address_secondary || firmProfile.addressSecondary}</p><p><a href={`mailto:${email}`}>{email}</a></p><p><a href={`https://wa.me/${whatsappHref}`}>WhatsApp: {whatsapp}</a></p><p>{settings.hours || firmProfile.hours}</p><p className="privacy-note">Interaksi awal tidak membentuk hubungan advokat-klien. Hindari mengirim dokumen atau informasi perkara yang bersifat rahasia.</p></aside></div></section>
  </>;
}
