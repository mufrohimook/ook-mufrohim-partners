import Link from "next/link";
import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/admin-login-form";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Masuk Admin", robots: { index: false, follow: false, nocache: true } };

export default function AdminLoginPage() {
  if (!isSupabaseConfigured) return <section className="admin-shell"><div className="admin-card"><p className="eyebrow">PANEL ADMIN</p><h1>Belum diaktifkan</h1><p>Admin baru dapat digunakan setelah variabel Supabase diisi pada Vercel dan akun berperan admin disiapkan. Jangan masukkan kata sandi pada halaman ini sebelum konfigurasi selesai.</p><Link className="text-link" href="/">Kembali ke website</Link></div></section>;
  return <section className="admin-shell"><div className="admin-card"><p className="eyebrow">OOK MUFROHIM & PARTNERS</p><h1>Masuk Admin</h1><p>Gunakan akun admin yang sudah dibuat di Supabase Auth.</p><AdminLoginForm /><p className="form-note" style={{ marginTop: 20 }}><Link href="/">Kembali ke website</Link></p></div></section>;
}
