import type { Insight, SiteStat } from "@/lib/types";

type Insertable<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; role: "admin" | "editor"; created_at: string };
        Insert: { id: string; role?: "admin" | "editor"; created_at?: string };
        Update: { role?: "admin" | "editor" };
        Relationships: [];
      };
      insights: {
        Row: Insight;
        Insert: Insertable<Insight, "id" | "created_at" | "updated_at" | "category" | "cover_image" | "published_at" | "meta_title" | "meta_description">;
        Update: Partial<Insight>;
        Relationships: [];
      };
      site_stats: {
        Row: SiteStat;
        Insert: Insertable<SiteStat, "id" | "sort_order" | "is_public">;
        Update: Partial<SiteStat>;
        Relationships: [];
      };
      consultation_requests: {
        Row: { id: string; full_name: string; email: string; phone: string | null; practice_area: string; message: string; created_at: string };
        Insert: { full_name: string; email: string; phone?: string | null; practice_area: string; message: string };
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: { is_admin: { Args: Record<string, never>; Returns: boolean } };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
