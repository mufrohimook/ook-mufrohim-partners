import { metadata } from "@/lib/seo";
import { getPublishedInsights } from "@/lib/insights";
import { FAQJsonLd } from "@/components/json-ld";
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

export const generateMetadata = () => metadata.home;

export default async function HomePage() {
  const recentInsights = await getPublishedInsights(3);
  return (
    <>
      <FAQJsonLd />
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
