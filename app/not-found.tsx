import type { Metadata } from "next";
import { NotFoundContent } from "@/components/not-found-content";

export const metadata: Metadata = {
  title: "Halaman tidak ditemukan | OOK MUFROHIM & PARTNERS",
  description: "Halaman yang Anda cari tidak tersedia. Gunakan tautan di bawah untuk kembali ke beranda atau membuka halaman bidang praktik.",
  robots: { index: false, follow: false, nocache: true },
};

export default function NotFound() {
  return <NotFoundContent />;
}
