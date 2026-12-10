import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, practiceAreas } from "@/lib/site";
import { faqItems } from "@/content/site";
import { headers } from "next/headers";

type JsonLdProps = { data: Record<string, unknown> };

export async function JsonLd({ data }: JsonLdProps) {
  const encoded = JSON.stringify(data).replace(/</g, "\\u003c");
  const nonce = (await headers()).get("x-nonce") || undefined;
  return <script nonce={nonce} type="application/ld+json" dangerouslySetInnerHTML={{ __html: encoded }} />;
}

export function OrganizationJsonLd() {
  return <>
    <JsonLd data={{
      "@context": "https://schema.org",
      "@type": ["LegalService", "Organization"],
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      logo: `${SITE_URL}/omp-logo-transparent.png`,
      areaServed: { "@type": "Country", name: "Indonesia" },
      knowsAbout: practiceAreas.map((area) => area.name),
      address: [{ "@type": "PostalAddress", streetAddress: "Jl Kedondong No 22", addressLocality: "Jagakarsa, Jakarta Selatan", addressRegion: "DKI Jakarta", addressCountry: "ID" }, { "@type": "PostalAddress", addressLocality: "Pringsewu", addressRegion: "Lampung", addressCountry: "ID" }],
      email: "mufrohimook@gmail.com",
      telephone: "+62 859 2827 391",
      openingHours: "Mo-Fr 09:00-18:00",
    }} />
    <JsonLd data={{
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      inLanguage: "id",
      publisher: { "@id": `${SITE_URL}/#organization` },
    }} />
    <JsonLd data={{
      "@context": "https://schema.org",
      "@type": "Attorney",
      "@id": `${SITE_URL}/#ook-mufrohim`,
      name: "Ook Mufrohim, S.H., M.H.",
      jobTitle: "Managing Partner",
      worksFor: { "@id": `${SITE_URL}/#organization` },
    }} />
  </>;
}

export function BreadcrumbJsonLd({ items }: { items: Array<{ name: string; href: string }> }) {
  return (
    <JsonLd data={{
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: `${SITE_URL}${item.href}`,
      })),
    }} />
  );
}

export function FAQJsonLd({ items = faqItems, id = `${SITE_URL}/#faq` }: { items?: ReadonlyArray<{ question: string; answer: string }>; id?: string } = {}) {
  return <JsonLd data={{
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": id,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  }} />;
}
