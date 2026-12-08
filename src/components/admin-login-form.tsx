"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminLoginForm() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const data = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: data.get("email"), password: data.get("password") }) });
      const result = await response.json() as { message?: string };
      if (response.ok) router.replace("/admin");
      else setMessage(result.message || "Email atau kata sandi tidak dapat diverifikasi.");
    } catch { setMessage("Layanan masuk sementara tidak tersedia."); }
    finally { setBusy(false); }
  }

  return <form className="form-grid" onSubmit={submit}>
    <label className="form-field form-field--full">Email<input className="input" type="email" name="email" autoComplete="username" required maxLength={254} /></label>
    <label className="form-field form-field--full">Kata sandi<input className="input" type="password" name="password" autoComplete="current-password" required maxLength={128} /></label>
    <div className="form-field form-field--full"><button className="button" disabled={busy}>{busy ? "Memeriksa…" : "Masuk"}</button>{message && <p className="status-message" role="alert">{message}</p>}</div>
  </form>;
}
