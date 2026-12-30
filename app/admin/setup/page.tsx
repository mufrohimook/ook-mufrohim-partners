import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { AdminAccountSetupForm } from "@/components/admin-account-setup-form";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Aktivasi Admin | OOK MUFROHIM & PARTNERS",
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminSetupPage() {
  if (!isSupabaseConfigured) redirect("/admin/login?error=unavailable");

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/login?error=unavailable");

  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user || !user.invited_at) redirect("/admin/login?error=invite");

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (profileError || profile?.role !== "admin") redirect("/admin/login?error=forbidden");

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
