import type { Metadata } from "next";
import Image from "next/image";
import { getPublishedWebinars } from "@/lib/public-workspace";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Webinar Hukum | OOK MUFROHIM & PARTNERS",
  description: "Jadwal webinar hukum dan pendaftaran dari OOK MUFROHIM & PARTNERS.",
  alternates: { canonical: `${SITE_URL}/webinar` },
};

export default async function WebinarPage() {
  const webinars = await getPublishedWebinars();
  return <section className="section"><div className="container"><p className="eyebrow">AGENDA FIRMA</p><h1 className="webinar-heading">Webinar</h1><p className="webinar-intro">Jadwal diskusi dan edukasi hukum yang dapat diikuti publik.</p>{webinars.length ? <div className="webinar-grid">{webinars.map((webinar) => <article className="webinar-card" key={webinar.id}>{webinar.poster_url && <div className="webinar-poster"><Image src={webinar.poster_url} alt={`Poster ${webinar.title}`} fill sizes="(max-width: 700px) 100vw, 42vw" unoptimized /></div>}<p className="eyebrow">{new Date(webinar.starts_at).toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Jakarta" })} WIB</p><h2>{webinar.title}</h2><p>Pembicara: {webinar.speaker}</p>{webinar.registration_url && <a className="button" href={webinar.registration_url} target="_blank" rel="noreferrer">Daftar webinar</a>}</article>)}</div> : <div className="admin-card webinar-empty">Belum ada jadwal webinar yang dipublikasikan.</div>}</div></section>;
}
