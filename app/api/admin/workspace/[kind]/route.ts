import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/supabase/server";
import { revalidatePublicContent } from "@/lib/revalidate-public";

const fields = {
  team: ["slug", "full_name", "title", "bio", "education", "expertise", "image_url", "status", "sort_order"],
  experience: ["slug", "title", "legal_area", "year", "description", "situation", "approach", "status", "sort_order"],
  webinar: ["slug", "title", "starts_at", "speaker", "poster_url", "registration_url", "status", "sort_order"],
  messages: ["status", "internal_note"],
  seo: ["page_key", "title", "description", "canonical_path", "og_image"],
  settings: ["setting_key", "setting_value"],
} as const;
const tables = { team: "professionals", experience: "experience_items", webinar: "webinars", messages: "consultation_requests", seo: "seo_settings", settings: "site_settings" } as const;
type Kind = keyof typeof tables;
const validStatus = (kind: Kind, value: unknown) => kind === "messages" ? ["new", "in_progress", "closed"].includes(String(value)) : kind === "team" || kind === "experience" || kind === "webinar" ? ["draft", "published"].includes(String(value)) : true;

function clean(kind: Kind, input: unknown) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const source = input as Record<string, unknown>;
  const result: Record<string, string | number | null> = {};
  for (const key of fields[kind]) {
    const value = source[key];
    if (value === undefined) continue;
    if (key === "year" && value === "") result[key] = null;
    else if (key === "sort_order" || key === "year") {
      const number = Number(value);
      if (!Number.isInteger(number) || number < (key === "year" ? 1900 : 0) || number > (key === "year" ? 2200 : 999)) return null;
      result[key] = number;
    } else if (value === null && key === "image_url" || value === null && key === "og_image") result[key] = null;
    else if (typeof value === "string" && value.length <= (key === "bio" || key === "description" || key === "situation" || key === "approach" || key === "internal_note" ? 12000 : 2000)) result[key] = value.trim();
    else return null;
  }
  if ("status" in result && !validStatus(kind, result.status)) return null;
  if (kind === "team" && (!result.full_name || !result.slug)) return null;
  if ((kind === "experience" || kind === "webinar") && (!result.title || !result.slug)) return null;
  if (kind === "webinar" && (!result.starts_at || !result.speaker || Number.isNaN(Date.parse(String(result.starts_at))))) return null;
  if (kind === "seo" && (!result.page_key || !result.title || !result.description)) return null;
  if (kind === "settings" && (!result.setting_key || result.setting_value === undefined)) return null;
  if (kind === "settings" && !["name", "tagline", "email", "whatsapp", "whatsapp_href", "address_primary", "address_secondary", "city", "hours", "instagram", "linkedin", "facebook"].includes(String(result.setting_key))) return null;
  if (kind === "settings" && ["instagram", "linkedin", "facebook"].includes(String(result.setting_key)) && result.setting_value) {
    try { const url = new URL(String(result.setting_value)); if (url.protocol !== "https:") return null; } catch { return null; }
  }
  for (const key of ["image_url", "poster_url", "registration_url", "og_image"]) {
    if (typeof result[key] === "string" && result[key]) {
      try {
        const parsed = new URL(String(result[key]), "https://local.invalid");
        if (!/^https?:$/.test(parsed.protocol) || String(result[key]).startsWith("//")) return null;
      } catch { return null; }
    }
  }
  return result;
}

async function context(kindValue: string) {
  if (!(kindValue in tables)) return { response: NextResponse.json({ message: "Menu tidak dikenal." }, { status: 404 }) };
  const kind = kindValue as Kind;
  const { supabase, isAdmin } = await getCurrentAdmin();
  if (!supabase) return { response: NextResponse.json({ message: "Backend belum dikonfigurasi." }, { status: 503 }) };
  if (!isAdmin) return { response: NextResponse.json({ message: "Akses ditolak." }, { status: 403, headers: { "Cache-Control": "private, no-store" } }) };
  return { kind, supabase };
}

export async function GET(_request: NextRequest, { params }: { params: Promise<{ kind: string }> }) {
  const { kind: requested } = await params;
  const ctx = await context(requested);
  if ("response" in ctx) return ctx.response;
  const { data, error } = await ctx.supabase.from(tables[ctx.kind]).select("*").order(ctx.kind === "messages" ? "created_at" : ctx.kind === "seo" ? "page_key" : ctx.kind === "settings" ? "setting_key" : "sort_order", { ascending: ctx.kind !== "messages" }).limit(500);
  if (error) return NextResponse.json({ message: "Data belum dapat dimuat." }, { status: 503 });
  return NextResponse.json(data ?? [], { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ kind: string }> }) {
  const { kind: requested } = await params;
  const ctx = await context(requested);
  if ("response" in ctx) return ctx.response;
  if (ctx.kind === "messages") return NextResponse.json({ message: "Pesan konsultasi tidak dapat dibuat dari panel." }, { status: 405 });
  const input = clean(ctx.kind, await request.json().catch(() => null));
  if (!input) return NextResponse.json({ message: "Data tidak valid." }, { status: 400 });
  const { data, error } = await ctx.supabase.from(tables[ctx.kind]).insert(input as never).select().single();
  if (error) return NextResponse.json({ message: error.code === "23505" ? "Slug atau kunci sudah digunakan." : "Data belum dapat disimpan." }, { status: error.code === "23505" ? 409 : 400 });
  revalidatePublicContent();
  return NextResponse.json(data, { status: 201, headers: { "Cache-Control": "private, no-store" } });
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ kind: string }> }) {
  const { kind: requested } = await params;
  const ctx = await context(requested);
  if ("response" in ctx) return ctx.response;
  const id = request.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ message: "ID wajib diisi." }, { status: 400 });
  const input = clean(ctx.kind, await request.json().catch(() => null));
  if (!input || !Object.keys(input).length) return NextResponse.json({ message: "Data tidak valid." }, { status: 400 });
  const key = ctx.kind === "seo" ? "page_key" : ctx.kind === "settings" ? "setting_key" : "id";
  const dynamicTable = ctx.supabase.from(tables[ctx.kind]);
  const update = dynamicTable.update(input as never) as unknown as { eq: (column: string, value: string) => { select: () => { maybeSingle: () => Promise<{ data: unknown; error: { code: string } | null }> } } };
  const { data, error } = await update.eq(key, id).select().maybeSingle();
  if (error) return NextResponse.json({ message: "Data belum dapat diperbarui." }, { status: 400 });
  if (!data) return NextResponse.json({ message: "Data tidak ditemukan." }, { status: 404 });
  if (ctx.kind !== "messages") revalidatePublicContent();
  return NextResponse.json(data, { headers: { "Cache-Control": "private, no-store" } });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ kind: string }> }) {
  const { kind: requested } = await params;
  const ctx = await context(requested);
  if ("response" in ctx) return ctx.response;
  if (ctx.kind === "seo" || ctx.kind === "settings") return NextResponse.json({ message: "Pengaturan inti tidak dapat dihapus." }, { status: 405 });
  const id = request.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ message: "ID wajib diisi." }, { status: 400 });
  const { error } = await ctx.supabase.from(tables[ctx.kind]).delete().eq("id", id);
  if (error) return NextResponse.json({ message: "Data belum dapat dihapus." }, { status: 400 });
  if (ctx.kind !== "messages") revalidatePublicContent();
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
}
