import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/supabase/server";
import { insightSchema } from "@/lib/validation";
import { revalidatePublicContent } from "@/lib/revalidate-public";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Context) {
  const { supabase, isAdmin } = await getCurrentAdmin();
  if (!supabase) return NextResponse.json({ message: "Backend belum dikonfigurasi." }, { status: 503 });
  if (!isAdmin) return NextResponse.json({ message: "Akses ditolak." }, { status: 403, headers: { "Cache-Control": "private, no-store" } });
  const input = insightSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ message: "Periksa kembali data insight." }, { status: 400 });
  const { id } = await params;
  const { data, error } = await supabase.from("insights").update(input.data).eq("id", id).select().maybeSingle();
  if (error) return NextResponse.json({ message: error.code === "23505" ? "Slug sudah digunakan." : "Insight belum dapat diperbarui." }, { status: error.code === "23505" ? 409 : 400 });
  if (!data) return NextResponse.json({ message: "Insight tidak ditemukan." }, { status: 404 });
  revalidatePublicContent();
  return NextResponse.json(data, { headers: { "Cache-Control": "private, no-store" } });
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  const { supabase, isAdmin } = await getCurrentAdmin();
  if (!supabase) return NextResponse.json({ message: "Backend belum dikonfigurasi." }, { status: 503 });
  if (!isAdmin) return NextResponse.json({ message: "Akses ditolak." }, { status: 403, headers: { "Cache-Control": "private, no-store" } });
  const { id } = await params;
  const { error } = await supabase.from("insights").delete().eq("id", id);
  if (error) return NextResponse.json({ message: "Insight belum dapat dihapus." }, { status: 400 });
  revalidatePublicContent();
  return NextResponse.json({ message: "Insight dihapus." }, { headers: { "Cache-Control": "private, no-store" } });
}
