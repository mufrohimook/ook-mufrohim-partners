import { z } from "zod";

const htmlLike = /<\/?[a-z][^>]*>/i;

export const insightSchema = z.object({
  title: z.string().trim().min(8).max(180),
  slug: z.string().trim().min(3).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  summary: z.string().trim().min(20).max(320),
  content_markdown: z.string().trim().min(40).max(50000).refine((value) => !htmlLike.test(value), "Konten HTML mentah tidak diizinkan."),
  category: z.string().trim().min(2).max(80),
  cover_image: z.string().url().max(2000).nullable().optional(),
  status: z.enum(["draft", "published"]),
  author: z.string().trim().max(120).nullable().optional(),
  published_at: z.string().datetime().nullable().optional(),
  meta_title: z.string().trim().max(70).nullable().optional(),
  meta_description: z.string().trim().max(160).nullable().optional(),
}).refine((value) => value.status !== "published" || (Boolean(value.published_at) && Boolean(value.author?.trim())), { message: "Tanggal terbit dan nama penulis diperlukan untuk publikasi." });

export const contactSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  email: z.email().max(254),
  phone: z.string().trim().max(30).optional().default(""),
  practice_area: z.string().trim().min(2).max(100),
  message: z.string().trim().min(20).max(1500).refine((value) => !/\b(nomor perkara|nomor ktp|npwp|password|kata sandi)\b/i.test(value), "Jangan masukkan nomor identitas, perkara, atau kata sandi."),
  website: z.string().max(0).optional().default(""),
  turnstile_token: z.string().min(1),
  consent: z.literal(true),
});

export const statSchema = z.object({
  label: z.string().trim().min(2).max(80),
  value: z.string().trim().min(1).max(30),
  sort_order: z.number().int().min(0).max(999).default(0),
  is_public: z.boolean().default(false),
});

export function slugFromTitle(title: string) {
  return title.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 100);
}
