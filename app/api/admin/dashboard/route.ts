import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/supabase/server";

export async function GET() {
  const { supabase, isAdmin } = await getCurrentAdmin();
  if (!supabase) return NextResponse.json({ message: "Backend belum dikonfigurasi." }, { status: 503 });
  if (!isAdmin) return NextResponse.json({ message: "Akses ditolak." }, { status: 403, headers: { "Cache-Control": "private, no-store" } });
  const now = new Date().toISOString();
  const [publishedInsights, draftInsights, publishedTeam, upcomingWebinars, newMessages, messageCount, messages] = await Promise.all([
    supabase.from("insights").select("id", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("insights").select("id", { count: "exact", head: true }).eq("status", "draft"),
    supabase.from("professionals").select("id", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("webinars").select("id", { count: "exact", head: true }).eq("status", "published").gte("starts_at", now),
    supabase.from("consultation_requests").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("consultation_requests").select("id", { count: "exact", head: true }),
    supabase.from("consultation_requests").select("id,full_name,practice_area,status,created_at").order("created_at", { ascending: false }).limit(5),
  ]);
  if (publishedInsights.error || draftInsights.error || publishedTeam.error || upcomingWebinars.error || newMessages.error || messageCount.error || messages.error) return NextResponse.json({ message: "Ringkasan belum dapat dimuat." }, { status: 503 });
  return NextResponse.json({ counts: { newMessages: newMessages.count ?? 0, totalMessages: messageCount.count ?? 0, publishedInsights: publishedInsights.count ?? 0, draftInsights: draftInsights.count ?? 0, publishedProfessionals: publishedTeam.count ?? 0, upcomingWebinars: upcomingWebinars.count ?? 0 }, recentMessages: messages.data ?? [] }, { headers: { "Cache-Control": "private, no-store" } });
}
