import "server-only";

import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import { createPublicSupabaseClient } from "@/lib/supabase/server";
import { matterExamples } from "@/content/site";
import { pageSeo, SITE_URL } from "@/lib/site";

export type ExperienceItem = { id: string; title: string; legal_area: string; year: number | null; description: string };
export type ProfessionalItem = { id: string; full_name: string; title: string; bio: string; education: string; expertise: string; image_url: string | null };
export type WebinarItem = { id: string; slug: string; title: string; starts_at: string; speaker: string; poster_url: string | null; registration_url: string | null };

async function loadPublishedWebinars(): Promise<WebinarItem[]> {
  const client = createPublicSupabaseClient();
  if (!client) return [];
  const { data, error } = await client.from("webinars").select("id,slug,title,starts_at,speaker,poster_url,registration_url").eq("status", "published").gte("starts_at", new Date().toISOString()).order("starts_at", { ascending: true });
  return error ? [] : data ?? [];
}

async function loadPublishedExperiences(): Promise<ExperienceItem[]> {
  const client = createPublicSupabaseClient();
  const fallback = matterExamples.map((row, index) => ({ id: `fallback-${index}`, title: row.title, legal_area: "Hukum", year: null, description: `${row.situation}\n\n${row.approach}` }));
  if (!client) return fallback;
  const { data, error } = await client.from("experience_items").select("id,title,legal_area,year,description").eq("status", "published").order("sort_order", { ascending: true });
  return !error && data?.length ? data : fallback;
}

async function loadPublishedProfessionals(): Promise<ProfessionalItem[]> {
  const client = createPublicSupabaseClient();
  if (!client) return [];
  const { data, error } = await client.from("professionals").select("id,full_name,title,bio,education,expertise,image_url").eq("status", "published").order("sort_order", { ascending: true });
  return error ? [] : data ?? [];
}

async function loadPublishedProfessional(slug: string): Promise<ProfessionalItem | null> {
  const client = createPublicSupabaseClient();
  if (!client) return null;
  const { data, error } = await client.from("professionals").select("id,full_name,title,bio,education,expertise,image_url").eq("slug", slug).eq("status", "published").maybeSingle();
  return error ? null : data;
}

async function loadPublicSettings() {
  const client = createPublicSupabaseClient();
  if (!client) return {} as Record<string, string>;
  const { data, error } = await client.from("site_settings").select("setting_key,setting_value");
  return error ? {} : Object.fromEntries((data ?? []).map((row) => [row.setting_key, row.setting_value]));
}

type SeoKey = keyof typeof pageSeo;
async function loadPageMetadata(key: SeoKey, fallback: Metadata): Promise<Metadata> {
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

const cacheOptions = { revalidate: 180, tags: ["public-content"] };
export const getPublishedWebinars = unstable_cache(loadPublishedWebinars, ["published-webinars"], cacheOptions);
export const getPublishedExperiences = unstable_cache(loadPublishedExperiences, ["published-experiences"], cacheOptions);
export const getPublishedProfessionals = unstable_cache(loadPublishedProfessionals, ["published-professionals"], cacheOptions);
export const getPublishedProfessional = unstable_cache(loadPublishedProfessional, ["published-professional"], cacheOptions);
export const getPublicSettings = unstable_cache(loadPublicSettings, ["public-settings"], cacheOptions);
export const getPageMetadata = unstable_cache(loadPageMetadata, ["public-page-metadata"], cacheOptions);
