"use client";

import Script from "next/script";
import { useRef, useState } from "react";
import { contactSchema } from "@/lib/validation";
import { firmProfile } from "@/content/site";

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: { sitekey: string; callback: (token: string) => void; "expired-callback": () => void; "error-callback": () => void }) => string;
      reset: (widgetId?: string) => void;
    };
  }
}

type Props = { enabled: boolean; siteKey: string };

export function ContactForm({ enabled, siteKey }: Props) {
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [token, setToken] = useState("");
  const captchaRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<string>("");

  const setupCaptcha = () => {
    if (!captchaRef.current || !window.turnstile || widgetRef.current || !siteKey) return;
    widgetRef.current = window.turnstile.render(captchaRef.current, {
      sitekey: siteKey,
      callback: setToken,
      "expired-callback": () => setToken(""),
      "error-callback": () => { setToken(""); setMessage("Verifikasi keamanan gagal. Muat ulang tantangan lalu coba lagi."); },
    });
  };

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const formElement = event.currentTarget;
    const data = new FormData(formElement);
    const parsed = contactSchema.safeParse({
      full_name: data.get("full_name"), email: data.get("email"), phone: data.get("phone"),
      practice_area: data.get("practice_area"), message: data.get("message"), website: data.get("website"),
      turnstile_token: token, consent: data.get("consent") === "on",
    });
    if (!parsed.success) { setMessage(parsed.error.issues[0]?.message ?? "Periksa kembali isian formulir."); return; }
    setSending(true);
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      const result = await response.json() as { message?: string };
      setMessage(result.message || (response.ok ? "Permintaan konsultasi diterima." : "Permintaan belum dapat dikirim."));
      if (response.ok) { formElement.reset(); setToken(""); if (widgetRef.current) window.turnstile?.reset(widgetRef.current); }
    } catch { setMessage("Koneksi bermasalah. Coba lagi nanti."); }
    finally { setSending(false); }
  }

  if (!enabled) return <div className="status-message" role="status">Formulir belum aktif karena saluran penerimaan konsultasi belum dikonfigurasi. Anda dapat menghubungi <a href={`mailto:${firmProfile.email}`}>{firmProfile.email}</a>. Jangan kirim detail perkara atau dokumen rahasia melalui email awal.</div>;

  return <>
    <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" onLoad={setupCaptcha} />
    <form className="form-grid" onSubmit={submit}>
      <label className="form-field">Nama<input className="input" name="full_name" autoComplete="name" required maxLength={120} /></label>
      <label className="form-field">Email<input className="input" type="email" name="email" autoComplete="email" required maxLength={254} /></label>
      <label className="form-field">Telepon (opsional)<input className="input" type="tel" name="phone" autoComplete="tel" maxLength={30} /></label>
      <label className="form-field">Bidang kebutuhan<select className="select" name="practice_area" required defaultValue=""><option value="" disabled>Pilih bidang</option><option>Litigasi & sengketa</option><option>Perbankan, lelang & eksekusi</option><option>Kepailitan & PKPU</option><option>Perceraian & hukum keluarga</option><option>Hukum korporasi</option><option>Debt recovery</option><option>Lainnya</option></select></label>
      <label className="form-field form-field--full">Ringkasan kebutuhan<textarea className="textarea" name="message" required minLength={20} maxLength={1500} aria-describedby="contact-privacy" /><span className="form-note">Cukup sampaikan ringkasan awal. Jangan sertakan nomor identitas, nomor perkara, kata sandi, atau lampiran rahasia.</span></label>
      <label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <label className="form-field form-field--full" style={{ display: "flex", alignItems: "flex-start", gap: 9 }}><input type="checkbox" name="consent" required /><span>Saya setuju informasi ini digunakan untuk menanggapi permintaan konsultasi dan telah membaca <a href="/kebijakan-privasi">kebijakan privasi</a>.</span></label>
      <div className="form-field form-field--full"><div ref={captchaRef} /><button className="button" type="submit" disabled={sending || !token}>{sending ? "Mengirim…" : "Kirim permintaan"}</button>{message && <p className="status-message" role="status">{message}</p>}</div>
      <p id="contact-privacy" className="privacy-note form-field--full">Kontak awal bukan nasihat hukum dan tidak membentuk hubungan advokat-klien. Jangan mengirim informasi rahasia sebelum ada pengaturan yang sesuai.</p>
    </form>
  </>;
}
