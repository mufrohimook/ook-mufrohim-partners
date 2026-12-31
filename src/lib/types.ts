export type InsightStatus = "draft" | "published";

export type Insight = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content_markdown: string;
  category: string;
  cover_image: string | null;
  status: InsightStatus;
  author: string | null;
  published_at: string | null;
  meta_title: string | null;
  meta_description: string | null;
  created_at: string;
  updated_at: string;
};

export type SiteStat = { id: string; label: string; value: string; sort_order: number; is_public: boolean };
export type InsightPreview = Pick<Insight, "id" | "slug" | "title" | "summary" | "category" | "cover_image" | "published_at" | "updated_at">;
