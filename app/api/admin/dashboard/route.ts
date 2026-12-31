import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/supabase/server";

export async function GET() {
  const { supabase, isAdmin } = await getCurrentAdmin();
  if (!supabase) return NextResponse.json({ message: "Backend belum dikonfigurasi." }, { status: 503 });
  if (!isAdmin) return NextResponse.json({ message: "Akses ditolak." }, { status: 403, headers: { "Cache-Control": "private, no-store" } });
  const [insights, team, experience, webinar, messageCount, messages] = await Promise.all([
    supabase.from("insights").select("id", { count: "exact", head: true }),
    supabase.from("professionals").select("id", { count: "exact", head: true }),
    supabase.from("experience_items").select("id", { count: "exact", head: true }),
    supabase.from("webinars").select("id", { count: "exact", head: true }),
    supabase.from("consultation_requests").select("id", { count: "exact", head: true }),
    supabase.from("consultation_requests").select("id,full_name,practice_area,status,created_at").order("created_at", { ascending: false }).limit(5),
  ]);
  if (insights.error || team.error || experience.error || webinar.error || messageCount.error || messages.error) return NextResponse.json({ message: "Ringkasan belum dapat dimuat." }, { status: 503 });
  return NextResponse.json({ counts: { insights: insights.count ?? 0, team: team.count ?? 0, experience: experience.count ?? 0, webinar: webinar.count ?? 0, messages: messageCount.count ?? 0 }, recentMessages: messages.data ?? [] }, { headers: { "Cache-Control": "private, no-store" } });
}
