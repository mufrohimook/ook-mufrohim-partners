import Image from "next/image";
import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Image className="footer-brand-mark" src="/omp-logo-transparent.png" width={2172} height={724} sizes="220px" alt="Logo OM&P OOK MUFROHIM & PARTNERS" />
          <Link href="/" className="footer-wordmark">{SITE_NAME}</Link>
          <p><em>Counsel You Can Trust.</em></p>
        </div>
        <div><h2>Jelajahi</h2><Link href="/tentang">Tentang Kami</Link><Link href="/bidang-praktik">Bidang Praktik</Link><Link href="/profesional/ook-mufrohim">Profil Profesional</Link><Link href="/insight">Insight Hukum</Link><Link href="/faq">FAQ</Link><Link href="/glosarium">Glosarium</Link></div>
        <div><h2>Hubungi</h2><Link href="/kontak">Formulir konsultasi</Link><p>Jl Kedondong No 22, Jagakarsa, Jakarta Selatan, DKI Jakarta</p><p>Pringsewu, Lampung</p><p>Senin–Jumat · 09.00–18.00 WIB</p><a href="mailto:mufrohimook@gmail.com">Email: mufrohimook@gmail.com</a><a href="https://wa.me/628592827391">WhatsApp: 0859 2827 391</a></div>
      </div>
      <div className="container footer-bottom"><span>© {new Date().getFullYear()} {SITE_NAME}</span><span>Informasi umum, bukan nasihat hukum.</span></div>
    </footer>
  );
}
