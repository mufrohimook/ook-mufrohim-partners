import { createPublicSupabaseClient } from "@/lib/supabase/server";
import type { Insight, SiteStat } from "@/lib/types";

export async function getPublishedInsights(limit = 50): Promise<Insight[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("insights")
    .select("*")
    .eq("status", "published")
    .lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false })
    .limit(limit);
  if (error) return [];
  return data ?? [];
}

export async function getPublishedInsight(slug: string): Promise<Insight | null> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("insights")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .lte("published_at", new Date().toISOString())
    .maybeSingle();
  return error ? null : data;
}

export async function getPublicStats(): Promise<SiteStat[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];
  const { data, error } = await supabase.from("site_stats").select("*").eq("is_public", true).order("sort_order");
  return error ? [] : data ?? [];
}
