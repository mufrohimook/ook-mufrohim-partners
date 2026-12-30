import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin-dashboard";
import { getCurrentAdmin, isSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin | OOK MUFROHIM & PARTNERS", robots: { index: false, follow: false, nocache: true } };

export default async function AdminPage() {
  if (!isSupabaseConfigured) redirect("/admin/login?error=unavailable");
  const { user, isAdmin } = await getCurrentAdmin();
  if (!user) redirect("/admin/login");
  if (!isAdmin) return <section className="admin-shell"><div className="admin-card"><p className="eyebrow">AKSES TERBATAS</p><h1>Akun tidak memiliki peran admin.</h1><p>Hubungi pengelola situs melalui kanal internal yang telah diverifikasi.</p><form action="/api/auth/logout" method="post"><button className="button">Keluar</button></form></div></section>;
  return <AdminDashboard email={user.email || ""} />;
}
