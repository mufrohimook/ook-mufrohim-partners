import { metadata } from "@/lib/seo";
import { getPublishedInsights } from "@/lib/insights";
import { FAQJsonLd, WebPageJsonLd } from "@/components/json-ld";
import { pageSeo } from "@/lib/site";
import { getPageMetadata } from "@/lib/public-workspace";
import {
  HomeAbout,
  HomeContact,
  HomeExperience,
  HomeFaq,
  HomeHero,
  HomeInsights,
  HomePractices,
  HomeProcess,
  HomeProfessionals,
  KeywordStrip,
} from "@/components/home-sections";

export const generateMetadata = () => getPageMetadata("home", metadata.home);
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const recentInsights = await getPublishedInsights(3);
  return (
    <>
      <FAQJsonLd />
      <WebPageJsonLd path="/" name={pageSeo.home.title} description={pageSeo.home.description} />
      <HomeHero />
      <KeywordStrip />
      <HomeAbout />
      <HomePractices />
      <HomeExperience />
      <HomeProcess />
      <HomeProfessionals />
      <HomeInsights insights={recentInsights} />
      <HomeFaq />
      <HomeContact />
    </>
  );
}
