import Link from "next/link";
import type { Metadata } from "next";
import { AdminAccountSetupForm } from "@/components/admin-account-setup-form";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Aktivasi Admin | OOK MUFROHIM & PARTNERS",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminSetupPage() {
  if (!isSupabaseConfigured) {
    return <section className="admin-shell"><div className="admin-card"><p className="eyebrow">PANEL ADMIN</p><h1>Aktivasi belum tersedia</h1><p>Konfigurasi akun belum aktif. Silakan hubungi pengelola situs.</p><Link className="text-link" href="/">Kembali ke website</Link></div></section>;
  }

  return (
    <section className="admin-shell">
      <div className="admin-card">
        <p className="eyebrow">OOK MUFROHIM &amp; PARTNERS</p>
        <h1>Aktivasi akun admin</h1>
        <AdminAccountSetupForm />
        <p className="form-note" style={{ marginTop: 20 }}><Link href="/admin/login">Kembali ke halaman masuk</Link></p>
      </div>
    </section>
  );
}
