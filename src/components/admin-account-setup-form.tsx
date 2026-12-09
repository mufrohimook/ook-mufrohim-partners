"use client";

import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";

type BrowserSupabaseClient = ReturnType<typeof createBrowserClient>;

export function AdminAccountSetupForm() {
  const router = useRouter();
  const supabaseRef = useRef<BrowserSupabaseClient | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("Memverifikasi tautan undangan…");

  useEffect(() => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !anonKey) return;

    const currentUrl = new URL(window.location.href);
    const fragment = new URLSearchParams(currentUrl.hash.replace(/^#/, ""));
    const accessToken = fragment.get("access_token");
    const refreshToken = fragment.get("refresh_token");
    const code = currentUrl.searchParams.get("code");
    window.history.replaceState({}, "", currentUrl.pathname);

    const supabase = createBrowserClient(supabaseUrl, anonKey);
    supabaseRef.current = supabase;

    const establishSession = async () => {
      const result = accessToken && refreshToken
        ? await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
        : code
          ? await supabase.auth.exchangeCodeForSession(code)
          : null;

      if (!result || result.error || !result.data.user) {
        setMessage("Tautan aktivasi tidak valid atau sudah kedaluwarsa. Minta undangan baru.");
        return;
      }

      setReady(true);
      setMessage("");
    };

    void establishSession();
    return () => {
      supabaseRef.current = null;
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const password = String(data.get("password") || "");
    const confirmation = String(data.get("confirmation") || "");

    if (password.length < 16) {
      setMessage("Gunakan kata sandi minimal 16 karakter.");
      return;
    }
    if (password !== confirmation) {
      setMessage("Konfirmasi kata sandi belum sama.");
      return;
    }

    setBusy(true);
    setMessage("");
    const supabase = supabaseRef.current;
    if (!supabase) {
      setMessage("Sesi aktivasi tidak tersedia. Minta undangan baru.");
      setBusy(false);
      return;
    }

    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setMessage("Kata sandi belum dapat disimpan. Coba kembali atau minta undangan baru.");
      setBusy(false);
      return;
    }

    router.replace("/admin");
    router.refresh();
  }

  return (
    <>
      <p>Gunakan tautan undangan kantor untuk membuat kata sandi baru yang hanya Anda ketahui.</p>
      {ready ? (
        <form className="form-grid" onSubmit={submit}>
          <label className="form-field form-field--full">
            Kata sandi baru
            <input className="input" type="password" name="password" autoComplete="new-password" minLength={16} maxLength={128} required />
          </label>
          <label className="form-field form-field--full">
            Ulangi kata sandi baru
            <input className="input" type="password" name="confirmation" autoComplete="new-password" minLength={16} maxLength={128} required />
          </label>
          <div className="form-field form-field--full">
            <button className="button" disabled={busy}>{busy ? "Menyimpan…" : "Simpan kata sandi"}</button>
          </div>
        </form>
      ) : null}
      {message ? <p className="status-message" role="status">{message}</p> : null}
    </>
  );
}
