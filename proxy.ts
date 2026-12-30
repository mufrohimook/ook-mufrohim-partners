import { NextRequest, NextResponse } from "next/server";
import { getAdminRequestState, updateSupabaseSession } from "@/lib/supabase/proxy";

function makeCsp(nonce: string) {
  const script = process.env.NODE_ENV === "development" ? "'self' 'unsafe-eval'" : "'self'";
  return [
    "default-src 'self'",
    `script-src ${script} 'nonce-${nonce}' 'strict-dynamic' https://challenges.cloudflare.com`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://*.supabase.co",
    "font-src 'self' data:",
    "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://challenges.cloudflare.com",
    "frame-src https://challenges.cloudflare.com",
    "form-action 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
}

// Missing Insight slugs are resolved before rendering so the response is a
// server-rendered 404 (throwing notFound() after a dynamic fetch only streams
// an error shell in this Next.js version). Fails open if Supabase is unreachable.
async function isMissingInsight(pathname: string) {
  const match = pathname.match(/^\/insight\/([^/]+)\/?$/);
  if (!match) return false;
  let slug: string;
  try {
    slug = decodeURIComponent(match[1]);
  } catch {
    return true;
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  // Without Supabase the page cannot load any article, so every slug is missing.
  if (!url || !key) return true;
  try {
    const query = new URLSearchParams({
      select: "slug",
      slug: `eq.${slug}`,
      status: "eq.published",
      published_at: `lte.${new Date().toISOString()}`,
      limit: "1",
    });
    const res = await fetch(`${url}/rest/v1/insights?${query}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      cache: "no-store",
    });
    if (!res.ok) return false;
    const rows = await res.json();
    return Array.isArray(rows) && rows.length === 0;
  } catch {
    return false;
  }
}

export async function proxy(request: NextRequest) {
  if (request.nextUrl.hostname.toLowerCase() === "ookmufrohim.com") {
    const canonicalUrl = request.nextUrl.clone();
    canonicalUrl.protocol = "https:";
    canonicalUrl.hostname = "www.ookmufrohim.com";
    return NextResponse.redirect(canonicalUrl, 308);
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = makeCsp(nonce);
  const pathname = request.nextUrl.pathname;
  const isAdminPage = pathname === "/admin" || (pathname.startsWith("/admin/") && pathname !== "/admin/login");
  if (isAdminPage) {
    const access = await getAdminRequestState(request);
    let destination = "";
    if (!access.configured) destination = "/admin/login?error=unavailable";
    else if (!access.user) destination = "/admin/login?error=invite";
    else if (!access.isAdmin) destination = "/admin/login?error=forbidden";
    else if (pathname === "/admin/setup" && !access.user.invited_at) destination = "/admin/login?error=invite";
    if (destination) {
      const denied = NextResponse.redirect(new URL(destination, request.url), 307);
      denied.headers.set("Cache-Control", "private, no-store, max-age=0");
      denied.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
      denied.headers.set("Content-Security-Policy", csp);
      return denied;
    }
  }
  if (request.method === "GET" && (await isMissingInsight(request.nextUrl.pathname))) {
    const notFoundUrl = request.nextUrl.clone();
    notFoundUrl.pathname = "/__halaman-tidak-ditemukan";
    notFoundUrl.search = "";
    const rewrite = NextResponse.rewrite(notFoundUrl);
    rewrite.headers.set("Content-Security-Policy", csp);
    rewrite.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    return rewrite;
  }
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", request.nextUrl.pathname);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const nextRequest = new NextRequest(request, { headers: requestHeaders });
  const response = await updateSupabaseSession(nextRequest);
  response.headers.set("Content-Security-Policy", csp);
  if (request.nextUrl.pathname.startsWith("/admin") || request.nextUrl.pathname.startsWith("/api/admin")) {
    response.headers.set("Cache-Control", "private, no-store, max-age=0");
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  }
  if (process.env.VERCEL_ENV === "preview") {
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|opengraph-image).*)"],
};
