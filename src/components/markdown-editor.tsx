"use client";

import { useState } from "react";
import { MarkdownContent } from "@/components/markdown-content";

export function MarkdownEditor({ name = "content_markdown", initialValue = "" }: { name?: string; initialValue?: string }) {
  const [value, setValue] = useState(initialValue);
  const [preview, setPreview] = useState(false);
  return <div className="form-field">
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span>Isi artikel (Markdown)</span><button className="button button--outline button--small" type="button" onClick={() => setPreview(!preview)}>{preview ? "Edit teks" : "Pratinjau"}</button></div>
    {preview ? <div className="privacy-note"><MarkdownContent source={value || "Pratinjau artikel akan tampil di sini."} /></div> : null}
    <textarea className="textarea" name={name} value={value} onChange={(event) => setValue(event.target.value)} required minLength={40} maxLength={50000} style={preview ? { position: "absolute", width: 1, height: 1, clipPath: "inset(50%)", overflow: "hidden" } : undefined} aria-hidden={preview} tabIndex={preview ? -1 : 0} />
    <span className="form-note">HTML mentah tidak diizinkan. Tautan dan Markdown ditampilkan sebagai teks aman.</span>
  </div>;
}
