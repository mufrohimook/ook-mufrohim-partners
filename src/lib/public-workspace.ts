import "server-only";

import type { Metadata } from "next";
import { createPublicSupabaseClient } from "@/lib/supabase/server";
import { matterExamples } from "@/content/site";
import { pageSeo, SITE_URL } from "@/lib/site";

export type ExperienceItem = { id: string; title: string; situation: string; approach: string };
export type ProfessionalItem = { id: string; full_name: string; title: string; bio: string; education: string; expertise: string; image_url: string | null };

export async function getPublishedExperiences(): Promise<ExperienceItem[]> {
  const client = createPublicSupabaseClient();
  if (!client) return matterExamples.map((row, index) => ({ id: `fallback-${index}`, ...row }));
  const { data, error } = await client.from("experience_items").select("id,title,situation,approach").eq("status", "published").order("sort_order", { ascending: true });
  return !error && data?.length ? data : matterExamples.map((row, index) => ({ id: `fallback-${index}`, ...row }));
}

export async function getPublishedProfessionals(): Promise<ProfessionalItem[]> {
  const client = createPublicSupabaseClient();
  if (!client) return [];
  const { data, error } = await client.from("professionals").select("id,full_name,title,bio,education,expertise,image_url").eq("status", "published").order("sort_order", { ascending: true });
  return error ? [] : data ?? [];
}

export async function getPublicSettings() {
  const client = createPublicSupabaseClient();
  if (!client) return {} as Record<string, string>;
  const { data, error } = await client.from("site_settings").select("setting_key,setting_value");
  return error ? {} : Object.fromEntries((data ?? []).map((row) => [row.setting_key, row.setting_value]));
}

type SeoKey = keyof typeof pageSeo;
export async function getPageMetadata(key: SeoKey, fallback: Metadata): Promise<Metadata> {
  const client = createPublicSupabaseClient();
  if (!client) return fallback;
  const { data, error } = await client.from("seo_settings").select("title,description,canonical_path,og_image").eq("page_key", key).maybeSingle();
  if (error || !data) return fallback;
  const canonical = new URL(data.canonical_path, SITE_URL).toString();
  return {
    ...fallback,
    title: data.title,
    description: data.description,
    alternates: { canonical },
    openGraph: { ...fallback.openGraph, title: data.title, description: data.description, url: canonical, ...(data.og_image ? { images: [data.og_image] } : {}) },
    twitter: { ...fallback.twitter, title: data.title, description: data.description, ...(data.og_image ? { images: [data.og_image] } : {}) },
  };
}
