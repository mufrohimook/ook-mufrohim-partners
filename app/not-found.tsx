import Link from "next/link";

export default function NotFound() {
  return <section className="section"><div className="container page-intro"><p className="eyebrow">404 · HALAMAN TIDAK DITEMUKAN</p><h1>Konten tidak tersedia.</h1><p>Alamat mungkin berubah atau konten belum dipublikasikan.</p><Link className="button" href="/">Kembali ke beranda</Link></div></section>;
}
