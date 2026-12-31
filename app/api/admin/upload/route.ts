import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/supabase/server";

const mimeToExtension = new Map([["image/jpeg", "jpg"], ["image/png", "png"], ["image/webp", "webp"]]);

export async function POST(request: NextRequest) {
  const { supabase, isAdmin } = await getCurrentAdmin();
  if (!supabase) return NextResponse.json({ message: "Backend belum dikonfigurasi." }, { status: 503 });
  if (!isAdmin) return NextResponse.json({ message: "Akses ditolak." }, { status: 403 });
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ message: "Berkas gambar tidak ditemukan." }, { status: 400 });
  const extension = mimeToExtension.get(file.type);
  if (!extension || file.size > 2 * 1024 * 1024) return NextResponse.json({ message: "Gunakan JPG, PNG, atau WebP maksimal 2 MB." }, { status: 400 });
  const bytes = new Uint8Array(await file.arrayBuffer());
  const isJpeg = file.type === "image/jpeg" && bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = file.type === "image/png" && bytes.length > 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
  const isWebp = file.type === "image/webp" && bytes.length > 12 && new TextDecoder().decode(bytes.slice(0, 4)) === "RIFF" && new TextDecoder().decode(bytes.slice(8, 12)) === "WEBP";
  if (!isJpeg && !isPng && !isWebp) return NextResponse.json({ message: "Isi berkas tidak cocok dengan format gambar yang dipilih." }, { status: 400 });
  const path = `${randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from("insight-covers").upload(path, bytes, { contentType: file.type, upsert: false });
  if (error) return NextResponse.json({ message: "Gambar belum dapat diunggah." }, { status: 400 });
  const { data } = supabase.storage.from("insight-covers").getPublicUrl(path);
  const { error: metadataError } = await supabase.from("media_assets").upsert({ path, display_name: file.name.slice(0, 180), alt_text: "" });
  if (metadataError) {
    await supabase.storage.from("insight-covers").remove([path]);
    return NextResponse.json({ message: "Metadata media belum dapat disimpan; unggahan dibatalkan." }, { status: 503 });
  }
  return NextResponse.json({ url: data.publicUrl }, { headers: { "Cache-Control": "private, no-store" } });
}
