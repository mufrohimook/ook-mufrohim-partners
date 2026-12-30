import { createPublicSupabaseClient } from "@/lib/supabase/server";
import type { Insight, SiteStat } from "@/lib/types";

export type PublishedInsightsResult = { posts: Insight[]; unavailable: boolean };

export async function getPublishedInsightsResult(limit = 50): Promise<PublishedInsightsResult> {
  try {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return { posts: [], unavailable: true };
    const { data, error } = await supabase
      .from("insights")
      .select("*")
      .eq("status", "published")
      .lte("published_at", new Date().toISOString())
      .order("published_at", { ascending: false })
      .limit(limit);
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

export async function getPublishedInsightResult(slug: string): Promise<PublishedInsightResult> {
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

export async function getPublishedInsights(limit = 50): Promise<Insight[]> {
  return (await getPublishedInsightsResult(limit)).posts;
}

export async function getPublicStats(): Promise<SiteStat[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];
  const { data, error } = await supabase.from("site_stats").select("*").eq("is_public", true).order("sort_order");
  return error ? [] : data ?? [];
}
