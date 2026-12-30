"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function AdminAccountSetupForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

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
    try {
      const response = await fetch("/api/auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = await response.json().catch(() => ({})) as { message?: string };
      if (!response.ok) {
        setMessage(result.message || "Kata sandi belum dapat disimpan. Minta undangan baru jika tautan sudah kedaluwarsa.");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setMessage("Layanan aktivasi sementara tidak tersedia.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <p>Gunakan tautan undangan kantor untuk membuat kata sandi baru yang hanya Anda ketahui.</p>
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
      {message ? <p className="status-message" role="status">{message}</p> : null}
    </>
  );
}
