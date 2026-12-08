import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin-dashboard";
import { getCurrentAdmin, isSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin | OOK MUFROHIM & PARTNERS", robots: { index: false, follow: false, nocache: true } };

export default async function AdminPage() {
  if (!isSupabaseConfigured) return <section className="admin-shell"><div className="admin-card"><p className="eyebrow">PANEL ADMIN</p><h1>Belum diaktifkan</h1><p>Panel administrasi dinonaktifkan sampai konfigurasi Supabase dan environment Vercel selesai. Tidak ada login atau data admin yang dapat diakses saat ini.</p><Link className="button" href="/">Kembali ke website</Link></div></section>;
  const { user, isAdmin } = await getCurrentAdmin();
  if (!user) redirect("/admin/login");
  if (!isAdmin) return <section className="admin-shell"><div className="admin-card"><p className="eyebrow">AKSES TERBATAS</p><h1>Akun tidak memiliki peran admin.</h1><p>Hubungi pengelola situs melalui kanal internal yang telah diverifikasi.</p><form action="/api/auth/logout" method="post"><button className="button">Keluar</button></form></div></section>;
  return <AdminDashboard email={user.email || ""} />;
}
