import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceSupabaseClient, getCurrentAdmin } from "@/lib/supabase/server";
import { SITE_URL } from "@/lib/site";

const inviteSchema = z.object({ email: z.email().max(254) });
function sameOrigin(request: NextRequest) {
  try {
    const host = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() || request.headers.get("host");
    const protocol = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || request.nextUrl.protocol.replace(/:$/, "");
    return Boolean(request.headers.get("origin") && new URL(request.headers.get("origin")!).origin === (host ? `${protocol}://${host}` : request.nextUrl.origin));
  } catch { return false; }
}
async function clients() {
  const { supabase, user, isAdmin } = await getCurrentAdmin();
  if (!supabase) return { response: NextResponse.json({ message: "Backend belum dikonfigurasi." }, { status: 503 }) };
  if (!user || !isAdmin) return { response: NextResponse.json({ message: "Akses ditolak." }, { status: user ? 403 : 401, headers: { "Cache-Control": "private, no-store" } }) };
  const service = createServiceSupabaseClient();
  if (!service) return { response: NextResponse.json({ message: "Pengelolaan admin belum dikonfigurasi." }, { status: 503 }) };
  return { service, user };
}

export async function GET() {
  const ctx = await clients();
  if ("response" in ctx) return ctx.response;
  const [{ data: profiles, error: profileError }, { data: authUsers, error: userError }] = await Promise.all([
    ctx.service.from("profiles").select("id,role"),
    ctx.service.auth.admin.listUsers({ page: 1, perPage: 1000 }),
  ]);
  if (profileError || userError) return NextResponse.json({ message: "Daftar admin belum dapat dimuat." }, { status: 503 });
  const users = new Map(authUsers.users.map((user) => [user.id, user.email || ""]));
  return NextResponse.json((profiles ?? []).filter((profile) => profile.role === "admin").map((profile) => ({ id: profile.id, email: users.get(profile.id) || "", role: profile.role })), { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ message: "Origin permintaan tidak diizinkan." }, { status: 403 });
  const ctx = await clients();
  if ("response" in ctx) return ctx.response;
  const input = inviteSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ message: "Alamat email tidak valid." }, { status: 400 });
  const email = input.data.email.toLowerCase();
  const { data: invited, error } = await ctx.service.auth.admin.inviteUserByEmail(email, { redirectTo: `${SITE_URL}/auth/confirm` });
  if (error || !invited.user) return NextResponse.json({ message: error?.code === "email_exists" ? "Email sudah terdaftar." : "Undangan belum dapat dikirim." }, { status: 400 });
  const { error: profileError } = await ctx.service.from("profiles").upsert({ id: invited.user.id, role: "admin" });
  if (profileError) {
    await ctx.service.auth.admin.deleteUser(invited.user.id);
    return NextResponse.json({ message: "Role admin belum dapat disiapkan; undangan dibatalkan." }, { status: 503 });
  }
  return NextResponse.json({ message: "Undangan admin dikirim." }, { status: 201, headers: { "Cache-Control": "private, no-store" } });
}

export async function DELETE(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ message: "Origin permintaan tidak diizinkan." }, { status: 403 });
  const ctx = await clients();
  if ("response" in ctx) return ctx.response;
  const id = request.nextUrl.searchParams.get("id") || "";
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ message: "ID admin tidak valid." }, { status: 400 });
  if (id === ctx.user.id) return NextResponse.json({ message: "Admin yang sedang login tidak dapat menghapus dirinya sendiri." }, { status: 409 });
  const { data: profiles, error: profileError } = await ctx.service.from("profiles").select("id").eq("role", "admin");
  if (profileError) return NextResponse.json({ message: "Jumlah admin belum dapat diverifikasi; penghapusan dihentikan." }, { status: 503 });
  if ((profiles ?? []).length <= 1) return NextResponse.json({ message: "Admin terakhir tidak boleh dihapus." }, { status: 409 });
  const { data: target, error: targetError } = await ctx.service.from("profiles").select("id,role").eq("id", id).eq("role", "admin").maybeSingle();
  if (targetError) return NextResponse.json({ message: "Akun target belum dapat diverifikasi." }, { status: 503 });
  if (!target) return NextResponse.json({ message: "Admin tidak ditemukan." }, { status: 404 });
  const { error: deleteProfileError } = await ctx.service.from("profiles").delete().eq("id", id).eq("role", "admin");
  if (deleteProfileError) return NextResponse.json({ message: "Role admin belum dapat dihapus." }, { status: 400 });
  const { error } = await ctx.service.auth.admin.deleteUser(id);
  if (error) {
    await ctx.service.from("profiles").upsert({ id, role: "admin" });
    return NextResponse.json({ message: "Akun belum dapat dihapus; akses admin dipulihkan." }, { status: 503 });
  }
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
}
