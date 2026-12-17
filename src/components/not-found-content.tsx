import Link from "next/link";

export function NotFoundContent() {
  return (
    <section className="section">
      <div className="container page-intro">
        <p className="eyebrow">404 · HALAMAN TIDAK DITEMUKAN</p>
        <h1>Konten tidak tersedia.</h1>
        <p>Alamat mungkin berubah atau konten belum dipublikasikan.</p>
        <p><Link className="text-link" href="/bidang-praktik">Lihat bidang praktik</Link> atau <Link className="text-link" href="/kontak">hubungi firma</Link>.</p>
        <Link className="button" href="/">Kembali ke beranda</Link>
      </div>
    </section>
  );
}
