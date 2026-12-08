import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/supabase/server";
import { statSchema } from "@/lib/validation";

export async function GET() {
  const { supabase, isAdmin } = await getCurrentAdmin();
  if (!supabase) return NextResponse.json({ message: "Backend belum dikonfigurasi." }, { status: 503 });
  if (!isAdmin) return NextResponse.json({ message: "Akses ditolak." }, { status: 403, headers: { "Cache-Control": "private, no-store" } });
  const { data, error } = await supabase.from("site_stats").select("*").order("sort_order");
  return error ? NextResponse.json({ message: "Data belum dapat dimuat." }, { status: 503 }) : NextResponse.json(data ?? [], { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: NextRequest) {
  const { supabase, isAdmin } = await getCurrentAdmin();
  if (!supabase) return NextResponse.json({ message: "Backend belum dikonfigurasi." }, { status: 503 });
  if (!isAdmin) return NextResponse.json({ message: "Akses ditolak." }, { status: 403 });
  const input = statSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ message: "Periksa kembali data statistik." }, { status: 400 });
  const { data, error } = await supabase.from("site_stats").insert(input.data).select().single();
  return error ? NextResponse.json({ message: "Statistik belum dapat disimpan." }, { status: 400 }) : NextResponse.json(data, { status: 201, headers: { "Cache-Control": "private, no-store" } });
}
