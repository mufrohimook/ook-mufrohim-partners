/* eslint-disable @next/next/no-img-element */
import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";
import { readFileSync } from "node:fs";

export const runtime = "nodejs";

const tokenCss = readFileSync(`${process.cwd()}/src/styles/tokens.css`, "utf8");
const token = (name: string) => tokenCss.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1] ?? "navy";
const logo = readFileSync(`${process.cwd()}/public/logo-om-mark.png`).toString("base64");

export const alt = "OOK MUFROHIM & PARTNERS — Counsel You Can Trust";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: "76px", background: token("--bg"), color: token("--fg"), position: "relative" }}>
      <div style={{ position: "absolute", right: "-90px", top: "-180px", width: "560px", height: "560px", borderRadius: "50%", border: `1px solid ${token("--brand")}` }} />
      <img src={`data:image/png;base64,${logo}`} alt="" style={{ width: 164, height: 102, objectFit: "contain", marginBottom: 26, background: token("--fg"), padding: 4 }} />
      <div style={{ color: token("--brand-light"), fontSize: 20, letterSpacing: 6, marginBottom: 34 }}>KANTOR HUKUM · JAKARTA</div>
      <div style={{ fontSize: 66, fontFamily: "Georgia, serif", lineHeight: 1.1 }}>{SITE_NAME}</div>
      <div style={{ width: 90, height: 2, background: token("--brand"), marginTop: 34, marginBottom: 26 }} />
      <div style={{ color: token("--brand-light"), fontSize: 34, fontFamily: "Georgia, serif", fontStyle: "italic" }}>Counsel You Can Trust</div>
    </div>,
    size,
  );
}
