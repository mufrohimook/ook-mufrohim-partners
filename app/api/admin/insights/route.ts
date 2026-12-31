import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/supabase/server";
import { insightSchema } from "@/lib/validation";
import { revalidatePublicContent } from "@/lib/revalidate-public";

export async function GET() {
  const { supabase, isAdmin } = await getCurrentAdmin();
  if (!supabase) return NextResponse.json({ message: "Backend belum dikonfigurasi." }, { status: 503 });
  if (!isAdmin) return NextResponse.json({ message: "Akses ditolak." }, { status: 403, headers: { "Cache-Control": "private, no-store" } });
  const { data, error } = await supabase.from("insights").select("*").order("updated_at", { ascending: false }).limit(500);
  if (error) return NextResponse.json({ message: "Data belum dapat dimuat." }, { status: 503 });
  return NextResponse.json(data ?? [], { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: NextRequest) {
  const { supabase, isAdmin } = await getCurrentAdmin();
  if (!supabase) return NextResponse.json({ message: "Backend belum dikonfigurasi." }, { status: 503 });
  if (!isAdmin) return NextResponse.json({ message: "Akses ditolak." }, { status: 403, headers: { "Cache-Control": "private, no-store" } });
  const input = insightSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ message: "Periksa kembali judul, ringkasan, isi, dan metadata." }, { status: 400 });
  const { data, error } = await supabase.from("insights").insert({ ...input.data, author: input.data.author ?? null }).select().single();
  if (error) return NextResponse.json({ message: error.code === "23505" ? "Slug sudah digunakan." : "Insight belum dapat disimpan." }, { status: error.code === "23505" ? 409 : 400 });
  revalidatePublicContent();
  return NextResponse.json(data, { status: 201, headers: { "Cache-Control": "private, no-store" } });
}
