import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/supabase/server";

const bucket = "insight-covers";
export async function GET() {
  const { supabase, isAdmin } = await getCurrentAdmin();
  if (!supabase) return NextResponse.json({ message: "Backend belum dikonfigurasi." }, { status: 503 });
  if (!isAdmin) return NextResponse.json({ message: "Akses ditolak." }, { status: 403, headers: { "Cache-Control": "private, no-store" } });
  const [files, details] = await Promise.all([
    supabase.storage.from(bucket).list("", { limit: 1000, sortBy: { column: "created_at", order: "desc" } }),
    supabase.from("media_assets").select("path,display_name,alt_text,created_at"),
  ]);
  if (files.error || details.error) return NextResponse.json({ message: "Media belum dapat dimuat." }, { status: 503 });
  const metadata = new Map((details.data ?? []).map((item) => [item.path, item]));
  const data = (files.data ?? []).filter((item) => item.id).map((item) => {
    const saved = metadata.get(item.name);
    const { data: publicUrl } = supabase.storage.from(bucket).getPublicUrl(item.name);
    return { path: item.name, url: publicUrl.publicUrl, display_name: saved?.display_name || item.name, alt_text: saved?.alt_text || "", created_at: saved?.created_at || item.created_at };
  });
  return NextResponse.json(data, { headers: { "Cache-Control": "private, no-store" } });
}

export async function PATCH(request: NextRequest) {
  const { supabase, isAdmin } = await getCurrentAdmin();
  if (!supabase) return NextResponse.json({ message: "Backend belum dikonfigurasi." }, { status: 503 });
  if (!isAdmin) return NextResponse.json({ message: "Akses ditolak." }, { status: 403 });
  const input = await request.json().catch(() => null) as { path?: unknown; display_name?: unknown; alt_text?: unknown } | null;
  if (!input || typeof input.path !== "string" || !/^[a-zA-Z0-9._-]{1,180}$/.test(input.path) || typeof input.display_name !== "string" || input.display_name.trim().length < 1 || input.display_name.length > 180 || typeof input.alt_text !== "string" || input.alt_text.length > 500) return NextResponse.json({ message: "Nama media atau alt text tidak valid." }, { status: 400 });
  const { error } = await supabase.from("media_assets").upsert({ path: input.path, display_name: input.display_name.trim(), alt_text: input.alt_text.trim() });
  if (error) return NextResponse.json({ message: "Metadata media belum dapat disimpan." }, { status: 400 });
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function DELETE(request: NextRequest) {
  const { supabase, isAdmin } = await getCurrentAdmin();
  if (!supabase) return NextResponse.json({ message: "Backend belum dikonfigurasi." }, { status: 503 });
  if (!isAdmin) return NextResponse.json({ message: "Akses ditolak." }, { status: 403 });
  const path = request.nextUrl.searchParams.get("path") || "";
  if (!/^[a-zA-Z0-9._-]{1,180}$/.test(path)) return NextResponse.json({ message: "Path media tidak valid." }, { status: 400 });
  const checks = await Promise.all([
    supabase.from("insights").select("id").ilike("cover_image", `%${path}%`).limit(1),
    supabase.from("professionals").select("id").ilike("image_url", `%${path}%`).limit(1),
    supabase.from("webinars").select("id").ilike("poster_url", `%${path}%`).limit(1),
    supabase.from("seo_settings").select("page_key").ilike("og_image", `%${path}%`).limit(1),
  ]);
  if (checks.some((check) => check.error)) return NextResponse.json({ message: "Pemakaian media belum dapat dipastikan; penghapusan dihentikan." }, { status: 503 });
  const usedBy = ["Insight", "Tim Profesional", "Webinar", "SEO"].filter((_label, index) => (checks[index].data?.length ?? 0) > 0);
  if (usedBy.length) return NextResponse.json({ message: `Berkas masih dipakai: ${usedBy.join(", ")}. Lepaskan dari konten tersebut sebelum menghapus.` }, { status: 409 });
  const { error } = await supabase.storage.from(bucket).remove([path]);
  if (error) return NextResponse.json({ message: "Berkas belum dapat dihapus." }, { status: 400 });
  await supabase.from("media_assets").delete().eq("path", path);
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
}
