import type { Metadata } from "next";
import { pageSeo, SITE_NAME, SITE_URL } from "@/lib/site";

type SeoEntry = { title: string; description: string };

export function createMetadata(entry: SeoEntry, path: string): Metadata {
  const canonical = `${SITE_URL}${path}`;
  return {
    title: entry.title,
    description: entry.description,
    alternates: { canonical },
    openGraph: {
      title: entry.title,
      description: entry.description,
      url: canonical,
      siteName: SITE_NAME,
      locale: "id_ID",
      type: "website",
    },
    twitter: { card: "summary_large_image", title: entry.title, description: entry.description },
    robots: { index: true, follow: true },
  };
}

export const metadata = {
  home: createMetadata(pageSeo.home, "/"),
  about: createMetadata(pageSeo.about, "/tentang"),
  practices: createMetadata(pageSeo.practices, "/bidang-praktik"),
  insight: createMetadata(pageSeo.insight, "/insight"),
  contact: createMetadata(pageSeo.contact, "/kontak"),
};

export function noIndexMetadata(title: string): Metadata {
  return { title, robots: { index: false, follow: false, nocache: true } };
}
