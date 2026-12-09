import type { CSSProperties } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pratinjau palet internal",
  robots: { index: false, follow: false, nocache: true },
};

const tokens = ["--brand", "--brand-light", "--brand-deep", "--brand-2", "--bg", "--bg-2", "--surface", "--surface-2", "--fg", "--muted", "--on-brand", "--danger"];

export default function PalettePreviewPage() {
  return (
    <section className="palette-preview">
      <div className="container">
        <p className="eyebrow">PRATINJAU INTERNAL</p>
        <h1>Palet warna firma</h1>
        <p>Token warna diturunkan dari logo OOK MUFROHIM &amp; PARTNERS. Perubahan dapat diuji dengan menjalankan <code>npm run palette</code>.</p>
        <div className="palette-swatches">
          {tokens.map((token) => <div className="palette-swatch" key={token}><span style={{ background: `var(${token})` } as CSSProperties} aria-hidden="true" /><code>{token}</code></div>)}
        </div>
        <div className="palette-sample">
          <h2>Contoh tampilan</h2>
          <p>Permukaan gelap, tipografi hangat, dan aksen emas menjaga hierarki yang tenang.</p>
          <div className="palette-actions"><a className="button" href="#contoh">Tombol utama</a><a className="button button--outline" href="#contoh">Tombol outline</a></div>
        </div>
      </div>
    </section>
  );
}
