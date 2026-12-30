import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;",
  })[character] || character);
}

function unavailable() {
  return NextResponse.json({ message: "Aktivasi admin belum dikonfigurasi." }, {
    status: 503,
    headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
  });
}

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash")?.trim() || "";
  const supabase = await createSupabaseServerClient();
  if (!supabase) return unavailable();
  if (!tokenHash || tokenHash.length > 512) {
    return NextResponse.redirect(new URL("/admin/login?error=invite", request.url), 303);
  }

  const escapedHash = escapeHtml(tokenHash);
  const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>Konfirmasi undangan admin</title></head><body><main><h1>Konfirmasi undangan admin</h1><p>Tekan tombol di bawah untuk memverifikasi undangan dan melanjutkan aktivasi akun.</p><form method="post" action="/auth/confirm"><input type="hidden" name="token_hash" value="${escapedHash}"><button type="submit">Konfirmasi undangan</button></form></main></body></html>`;
  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const attempt = rateLimit(`invite-confirm:${ip}`, 8, 10 * 60 * 1000);
  if (!attempt.allowed) {
    return NextResponse.json({ message: "Terlalu banyak percobaan. Minta undangan baru jika tautan tidak berhasil." }, {
      status: 429,
      headers: { "Retry-After": String(attempt.retryAfter), "Cache-Control": "no-store" },
    });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return unavailable();

  const form = await request.formData().catch(() => null);
  const tokenHashValue = form?.get("token_hash");
  const tokenHash = typeof tokenHashValue === "string" ? tokenHashValue.trim() : "";
  if (!tokenHash || tokenHash.length > 512) {
    return NextResponse.redirect(new URL("/admin/login?error=invite", request.url), 303);
  }

  const { data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: "invite" });
  if (error || !data.user || !data.user.invited_at) {
    return NextResponse.redirect(new URL("/admin/login?error=invite", request.url), 303);
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle();
  if (profileError || profile?.role !== "admin") {
    await supabase.auth.signOut();
    return NextResponse.redirect(new URL("/admin/login?error=forbidden", request.url), 303);
  }

  return NextResponse.redirect(new URL("/admin/setup", request.url), 303);
}
