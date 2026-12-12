import type { Metadata, Viewport } from "next";
import { DM_Sans, Lora } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { OrganizationJsonLd } from "@/components/json-ld";
import { PageTransition } from "@/components/page-transition";
import { ScrollTopButton } from "@/components/scroll-top-button";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { ScrollProgress } from "@/components/scroll-progress";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const lora = Lora({ subsets: ["latin"], display: "swap", variable: "--font-lora" });
const dmSans = DM_Sans({ subsets: ["latin"], display: "swap", variable: "--font-dm-sans" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Kantor Hukum Jakarta | OOK MUFROHIM & PARTNERS",
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: { type: "website", locale: "id_ID", siteName: SITE_NAME, title: SITE_NAME, description: SITE_DESCRIPTION, url: SITE_URL, images: [{ url: `${SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: `${SITE_NAME} — firma hukum di Jakarta` }] },
  twitter: { card: "summary_large_image", title: SITE_NAME, description: SITE_DESCRIPTION, images: [`${SITE_URL}/twitter-image`] },
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
    ...(process.env.BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } } : {}),
  },
  robots: { index: true, follow: true },
  icons: { icon: "/omp-logo-icon.svg?v=5", shortcut: "/omp-logo-icon.svg?v=5", apple: "/omp-logo-icon.svg?v=5" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${lora.variable} ${dmSans.variable}`}>
      <body>
        <a className="skip-link" href="#main">Lewati ke konten</a>
        <ScrollProgress />
        <OrganizationJsonLd />
        <SiteHeader />
        <main id="main"><PageTransition>{children}</PageTransition></main>
        <SiteFooter />
        <ScrollTopButton />
        {process.env.NEXT_PUBLIC_WHATSAPP_NUMBER && <WhatsAppButton number={process.env.NEXT_PUBLIC_WHATSAPP_NUMBER} />}
      </body>
    </html>
  );
}
