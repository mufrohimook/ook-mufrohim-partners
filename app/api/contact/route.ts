import { NextRequest, NextResponse } from "next/server";
import { contactSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
import { createServiceSupabaseClient } from "@/lib/supabase/server";
import { runtimeEnv } from "@/lib/env";

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const limit = rateLimit(`contact:${ip}`, 3, 15 * 60 * 1000);
  if (!limit.allowed) return NextResponse.json({ message: "Terlalu banyak permintaan. Coba lagi nanti." }, { status: 429, headers: { "Retry-After": String(limit.retryAfter), "Cache-Control": "no-store" } });
  const parsed = contactSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Periksa kembali isian dan persetujuan Anda." }, { status: 400, headers: { "Cache-Control": "no-store" } });
  const secret = runtimeEnv.TURNSTILE_SECRET_KEY;
  const service = createServiceSupabaseClient();
  if (!secret || !service || runtimeEnv.CONTACT_FORM_ENABLED !== "true") return NextResponse.json({ message: "Formulir belum diaktifkan oleh pengelola." }, { status: 503, headers: { "Cache-Control": "no-store" } });

  const form = new URLSearchParams({ secret, response: parsed.data.turnstile_token });
  if (ip !== "unknown") form.set("remoteip", ip);
  const verification = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: form, cache: "no-store" }).then((response) => response.json() as Promise<{ success?: boolean }>).catch(() => ({ success: false }));
  if (!verification.success) return NextResponse.json({ message: "Verifikasi keamanan gagal. Coba lagi." }, { status: 400, headers: { "Cache-Control": "no-store" } });

  const { full_name, email, phone, practice_area, message } = parsed.data;
  const { error } = await service.from("consultation_requests").insert({ full_name, email, phone: phone || null, practice_area, message });
  if (error) return NextResponse.json({ message: "Permintaan belum dapat diterima. Coba lagi nanti." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  return NextResponse.json({ message: "Permintaan konsultasi diterima. Hindari mengirim dokumen rahasia melalui balasan email." }, { headers: { "Cache-Control": "no-store" } });
}
