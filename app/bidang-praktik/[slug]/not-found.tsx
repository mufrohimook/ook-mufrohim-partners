import type { Metadata } from "next";
import { NotFoundContent } from "@/components/not-found-content";

export const metadata: Metadata = {
  title: "Bidang praktik tidak ditemukan | OOK MUFROHIM & PARTNERS",
  description: "Halaman bidang praktik yang Anda cari tidak tersedia. Buka daftar bidang praktik atau kembali ke beranda.",
  robots: { index: false, follow: false, nocache: true },
};

export default function PracticeNotFound() {
  return <NotFoundContent />;
}
