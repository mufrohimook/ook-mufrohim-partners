import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/dev"] },
      ...["Googlebot", "Bingbot", "OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "DuckAssistBot", "Applebot"].map((userAgent) => ({ userAgent, allow: "/", disallow: ["/admin", "/api/", "/dev"] })),
      // Training crawlers are currently allowed; block explicitly here later if the firm's policy changes.
      ...["GPTBot", "ClaudeBot", "CCBot", "Google-Extended", "Applebot-Extended", "Meta-ExternalAgent"].map((userAgent) => ({ userAgent, allow: "/", disallow: ["/admin", "/api/", "/dev"] })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
