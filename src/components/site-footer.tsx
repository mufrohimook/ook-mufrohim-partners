import Image from "next/image";
import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Image className="footer-brand-mark" src="/logo-om-full-light.png" width={1535} height={1024} alt="" />
          <Link href="/" className="footer-wordmark">{SITE_NAME}</Link>
          <p><em>Counsel You Can Trust.</em></p>
        </div>
        <div><h2>Jelajahi</h2><Link href="/tentang">Tentang Kami</Link><Link href="/bidang-praktik">Bidang Praktik</Link><Link href="/#pengalaman">Pengalaman</Link><Link href="/insight">Insight Hukum</Link></div>
        <div><h2>Hubungi</h2><Link href="/kontak">Formulir konsultasi</Link><p>Jakarta, Indonesia</p><p>Senin–Jumat · 09.00–18.00 WIB</p></div>
      </div>
      <div className="container footer-bottom"><span>© {new Date().getFullYear()} {SITE_NAME}</span><span>Informasi umum, bukan nasihat hukum.</span></div>
    </footer>
  );
}
