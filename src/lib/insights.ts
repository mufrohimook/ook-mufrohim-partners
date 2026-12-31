import { createPublicSupabaseClient } from "@/lib/supabase/server";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import type { Insight, InsightPreview, SiteStat } from "@/lib/types";

export type PublishedInsightsResult = { posts: InsightPreview[]; unavailable: boolean };

async function loadPublishedInsights(limit = 50): Promise<PublishedInsightsResult> {
  try {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return { posts: [], unavailable: true };
    const { data, error } = await supabase
      .from("insights")
      .select("id,slug,title,summary,category,cover_image,published_at,updated_at")
      .eq("status", "published")
      .lte("published_at", new Date().toISOString())
      .order("published_at", { ascending: false })
      .limit(limit)
      .abortSignal(AbortSignal.timeout(8000));
    if (error) return { posts: [], unavailable: true };
    return { posts: data ?? [], unavailable: false };
  } catch {
    return { posts: [], unavailable: true };
  }
}

export type PublishedInsightResult =
  | { status: "published"; post: Insight }
  | { status: "not-found" }
  | { status: "unavailable" };

async function loadPublishedInsight(slug: string): Promise<PublishedInsightResult> {
  try {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return { status: "unavailable" };
    const { data, error } = await supabase
      .from("insights")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .lte("published_at", new Date().toISOString())
      .maybeSingle();
    if (error) return { status: "unavailable" };
    return data ? { status: "published", post: data } : { status: "not-found" };
  } catch {
    return { status: "unavailable" };
  }
}

const cachedList = unstable_cache(async (limit: number) => {
  const result = await loadPublishedInsights(limit);
  if (result.unavailable) throw new Error("Published insights unavailable");
  return result;
}, ["published-insight-list"], { revalidate: 180, tags: ["public-content"] });

const cachedDetail = unstable_cache(async (slug: string) => {
  const result = await loadPublishedInsight(slug);
  if (result.status === "unavailable") throw new Error("Published insight unavailable");
  return result;
}, ["published-insight-detail"], { revalidate: 180, tags: ["public-content"] });

export async function getPublishedInsightsResult(limit = 50): Promise<PublishedInsightsResult> {
  try { return await cachedList(limit); } catch { return { posts: [], unavailable: true }; }
}

export async function getFreshPublishedInsights(): Promise<PublishedInsightsResult> {
  return loadPublishedInsights(1000);
}

export const getPublishedInsightResult = cache(async (slug: string): Promise<PublishedInsightResult> => {
  try { return await cachedDetail(slug); } catch { return { status: "unavailable" }; }
});

export async function getPublishedInsights(limit = 50): Promise<InsightPreview[]> {
  return (await getPublishedInsightsResult(limit)).posts;
}

export async function getPublicStats(): Promise<SiteStat[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];
  const { data, error } = await supabase.from("site_stats").select("*").eq("is_public", true).order("sort_order");
  return error ? [] : data ?? [];
}
