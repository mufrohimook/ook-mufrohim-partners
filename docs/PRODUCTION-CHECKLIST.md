# Production checklist — do not execute without authorization

This checklist is documentation only. Do not change Production environments, aliases, domains, DNS, Supabase auth URLs, or Cloudflare widgets until the owner writes exactly `IZIN PRODUCTION: ya`.

- [ ] Create or select a separate Supabase Production project; do not reuse the Preview database.
- [ ] Review and apply only the approved additive migration; verify RLS is enabled for every public table and test anonymous denial.
- [ ] Create the Production admin account through the local hidden-password script; never share the password in chat.
- [ ] Create a separate real Cloudflare Turnstile widget restricted to `ookmufrohim.com` and `www.ookmufrohim.com`; do not reuse Preview test keys.
- [ ] Configure only Production-scoped environment variables in Vercel after authorization; keep service-role and Turnstile secret values server-only.
- [ ] Set Supabase Production Site URL and redirect URLs to the approved canonical domain only.
- [ ] Review old-route 301 mappings, www/non-www canonical and TLS/domain settings before any alias or DNS change.
- [ ] Verify production sitemap, robots, canonical metadata, JSON-LD, security headers, contact form, admin authorization, and anonymous RLS denial.
- [ ] Submit sitemap in Search Console and Bing Webmaster Tools after launch.
- [ ] Record current Production deployment ID and rollback procedure before promotion.
- [ ] Run post-release smoke tests and monitor errors; promote/rollback only with owner authorization.
