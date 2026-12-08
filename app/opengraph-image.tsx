import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

export const alt = "OOK MUFROHIM & PARTNERS — Counsel You Can Trust";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: "76px", background: "#06182b", color: "#fffefa", position: "relative" }}>
      <div style={{ position: "absolute", right: "-90px", top: "-180px", width: "560px", height: "560px", borderRadius: "50%", border: "1px solid #d9ff0088" }} />
      <div style={{ color: "#d9ff00", fontSize: 20, letterSpacing: 6, marginBottom: 34 }}>JAKARTA · INDONESIA</div>
      <div style={{ fontSize: 66, fontFamily: "Georgia, serif", lineHeight: 1.1 }}>{SITE_NAME}</div>
      <div style={{ width: 90, height: 2, background: "#d9ff00", marginTop: 34, marginBottom: 26 }} />
      <div style={{ color: "#d9ff00", fontSize: 34, fontFamily: "Georgia, serif", fontStyle: "italic" }}>Counsel You Can Trust</div>
    </div>,
    size,
  );
}
