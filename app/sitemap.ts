import type { MetadataRoute } from "next";
import { getPublishedInsights } from "@/lib/insights";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages = ["/", "/tentang", "/bidang-praktik", "/bidang-praktik/litigasi", "/bidang-praktik/corporate", "/bidang-praktik/debt-recovery", "/bidang-praktik/employment", "/bidang-praktik/intellectual-property", "/bidang-praktik/corporate-retainer", "/bidang-praktik/kredit-macet", "/bidang-praktik/lelang", "/bidang-praktik/perceraian-hukum-keluarga", "/glosarium", "/faq", "/profesional/ook-mufrohim", "/insight", "/webinar", "/kontak", "/kebijakan-privasi"];
  const posts = await getPublishedInsights(1000);
  return [
    ...staticPages.map((path) => ({ url: path === "/" ? SITE_URL : `${SITE_URL}${path}`, lastModified: new Date("2026-12-12T00:00:00+07:00"), changeFrequency: path === "/insight" ? "daily" as const : "monthly" as const, priority: path === "/" ? 1 : 0.7 })),
    ...posts.map((post) => ({ url: `${SITE_URL}/insight/${post.slug}`, lastModified: new Date(post.updated_at), changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
