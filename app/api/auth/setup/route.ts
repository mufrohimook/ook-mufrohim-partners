import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAdmin } from "@/lib/supabase/server";

const schema = z.object({ password: z.string().min(16).max(128) });

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  let sameOrigin = false;
  try {
    const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
    const host = forwardedHost || request.headers.get("host");
    const forwardedProtocol = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const protocol = forwardedProtocol || request.nextUrl.protocol.replace(/:$/, "");
    const expectedOrigin = host ? new URL(`${protocol}://${host}`).origin : request.nextUrl.origin;
    sameOrigin = Boolean(origin && new URL(origin).origin === expectedOrigin);
  } catch {
    sameOrigin = false;
  }
  if (!sameOrigin) return NextResponse.json({ message: "Origin permintaan tidak diizinkan." }, { status: 403, headers: { "Cache-Control": "no-store" } });

  const { supabase, user, isAdmin } = await getCurrentAdmin();
  if (!supabase) return NextResponse.json({ message: "Aktivasi admin belum dikonfigurasi." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  if (!user) return NextResponse.json({ message: "Sesi undangan tidak tersedia." }, { status: 401, headers: { "Cache-Control": "no-store" } });
  if (!isAdmin || !user.invited_at) return NextResponse.json({ message: "Undangan admin yang valid diperlukan." }, { status: 403, headers: { "Cache-Control": "no-store" } });

  const input = schema.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ message: "Kata sandi harus terdiri dari 16–128 karakter." }, { status: 400, headers: { "Cache-Control": "no-store" } });

  const { error } = await supabase.auth.updateUser({ password: input.data.password });
  if (error) return NextResponse.json({ message: "Kata sandi belum dapat disimpan. Minta undangan baru jika tautan sudah kedaluwarsa." }, { status: 400, headers: { "Cache-Control": "no-store" } });

  return NextResponse.json({ message: "Aktivasi admin selesai." }, { headers: { "Cache-Control": "private, no-store" } });
}
