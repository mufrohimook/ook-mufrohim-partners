import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { rateLimit } from "@/lib/rate-limit";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const schema = z.object({ email: z.email().max(254), password: z.string().min(1).max(128) });

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const attempt = rateLimit(`login:${ip}`, 8, 10 * 60 * 1000);
  if (!attempt.allowed) return NextResponse.json({ message: "Terlalu banyak percobaan. Coba beberapa saat lagi." }, { status: 429, headers: { "Retry-After": String(attempt.retryAfter), "Cache-Control": "no-store" } });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Email atau kata sandi tidak dapat diverifikasi." }, { status: 400, headers: { "Cache-Control": "no-store" } });
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ message: "Login admin belum dikonfigurasi." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.user) return NextResponse.json({ message: "Email atau kata sandi tidak dapat diverifikasi." }, { status: 401, headers: { "Cache-Control": "no-store" } });
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  if (profile?.role !== "admin") {
    await supabase.auth.signOut();
    return NextResponse.json({ message: "Akun tidak memiliki akses admin." }, { status: 403, headers: { "Cache-Control": "no-store" } });
  }
  return NextResponse.json({ message: "Berhasil masuk." }, { headers: { "Cache-Control": "private, no-store" } });
}
