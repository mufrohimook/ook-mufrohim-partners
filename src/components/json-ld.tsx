import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, practiceAreas } from "@/lib/site";
import { faqItems } from "@/content/site";

type JsonLdProps = { data: Record<string, unknown> };

// JSON-LD is inert data, not executable script. Keeping it free of request APIs
// lets pages stay static/cacheable while CSP still protects executable scripts.
export function JsonLd({ data }: JsonLdProps) {
  const encoded = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: encoded }} />;
}

export function OrganizationJsonLd() {
  return <JsonLd data={{
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["LegalService", "Organization"],
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        logo: `${SITE_URL}/omp-logo-transparent.png`,
        image: `${SITE_URL}/opengraph-image`,
        areaServed: [{ "@type": "Country", name: "Indonesia" }, { "@type": "City", name: "Jakarta" }],
        knowsAbout: practiceAreas.map((area) => area.name),
        address: { "@type": "PostalAddress", streetAddress: "Jl Kedondong No 22", addressLocality: "Jagakarsa, Jakarta Selatan", addressRegion: "DKI Jakarta", addressCountry: "ID" },
        location: { "@type": "Place", name: "Kantor Pringsewu", address: { "@type": "PostalAddress", addressLocality: "Pringsewu", addressRegion: "Lampung", addressCountry: "ID" } },
        email: "mufrohimook@gmail.com",
        telephone: "+62 859 2827 391",
        openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "18:00" }],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        inLanguage: "id",
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
    ],
  }} />;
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

export function WebPageJsonLd({ type = "WebPage", path, name, description }: { type?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage" | "ProfilePage"; path: string; name: string; description: string }) {
  const url = path === "/" ? SITE_URL : `${SITE_URL}${path}`;
  return <JsonLd data={{
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: "id",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#organization` },
  }} />;
}

export function ItemListJsonLd({ path, name, items }: { path: string; name: string; items: ReadonlyArray<{ name: string; href: string }> }) {
  const url = `${SITE_URL}${path}`;
  return <JsonLd data={{
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${url}#items`,
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: `${SITE_URL}${item.href}`,
    })),
  }} />;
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
