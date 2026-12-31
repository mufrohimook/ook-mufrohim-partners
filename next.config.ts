import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  trailingSlash: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "**.supabase.co", pathname: "/storage/v1/object/public/insight-covers/**" }],
  },
  async redirects() {
    return [
      { source: "/index.html", destination: "/", statusCode: 301 },
      { source: "/tentang.html", destination: "/tentang", statusCode: 301 },
      { source: "/layanan.html", destination: "/bidang-praktik", statusCode: 301 },
      { source: "/artikel.html", destination: "/insight", statusCode: 301 },
      { source: "/konsultasi.html", destination: "/kontak", statusCode: 301 },
      { source: "/litigasi.html", destination: "/bidang-praktik/litigasi", statusCode: 301 },
      { source: "/corporate.html", destination: "/bidang-praktik/corporate", statusCode: 301 },
      { source: "/debt-recovery.html", destination: "/bidang-praktik/debt-recovery", statusCode: 301 },
      { source: "/bidang-praktik/perceraian", destination: "/bidang-praktik/perceraian-hukum-keluarga", statusCode: 301 },
      { source: "/bidang-praktik/retainer-lawyer", destination: "/bidang-praktik/corporate-retainer", statusCode: 301 },
      { source: "/insight.html", destination: "/insight", statusCode: 301 },
      { source: "/admin.html", destination: "/admin", statusCode: 301 },
      { source: "/management.html", destination: "/admin", statusCode: 301 },
      { source: "/invoice.html", destination: "/admin", statusCode: 301 },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "X-Robots-Tag", value: "max-image-preview:large, max-snippet:-1, max-video-preview:-1" },
        ],
      },
    ];
  },
};

export default nextConfig;
