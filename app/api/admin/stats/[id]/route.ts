import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/supabase/server";
import { statSchema } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Context) {
  const { supabase, isAdmin } = await getCurrentAdmin();
  if (!supabase) return NextResponse.json({ message: "Backend belum dikonfigurasi." }, { status: 503 });
  if (!isAdmin) return NextResponse.json({ message: "Akses ditolak." }, { status: 403 });
  const input = statSchema.partial().safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ message: "Periksa kembali data statistik." }, { status: 400 });
  const { id } = await params;
  const { data, error } = await supabase.from("site_stats").update(input.data).eq("id", id).select().maybeSingle();
  return error || !data ? NextResponse.json({ message: "Statistik belum dapat diperbarui." }, { status: 400 }) : NextResponse.json(data, { headers: { "Cache-Control": "private, no-store" } });
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  const { supabase, isAdmin } = await getCurrentAdmin();
  if (!supabase) return NextResponse.json({ message: "Backend belum dikonfigurasi." }, { status: 503 });
  if (!isAdmin) return NextResponse.json({ message: "Akses ditolak." }, { status: 403 });
  const { id } = await params;
  const { error } = await supabase.from("site_stats").delete().eq("id", id);
  return error ? NextResponse.json({ message: "Statistik belum dapat dihapus." }, { status: 400 }) : NextResponse.json({ message: "Data dihapus." }, { headers: { "Cache-Control": "private, no-store" } });
}
