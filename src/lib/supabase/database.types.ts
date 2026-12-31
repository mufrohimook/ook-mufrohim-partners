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
        Row: { id: string; full_name: string; email: string; phone: string | null; practice_area: string; message: string; created_at: string; status: "new" | "in_progress" | "closed"; internal_note: string; updated_at: string };
        Insert: { full_name: string; email: string; phone?: string | null; practice_area: string; message: string };
        Update: Partial<{ status: "new" | "in_progress" | "closed"; internal_note: string }>;
        Relationships: [];
      };
      professionals: {
        Row: { id: string; slug: string; full_name: string; title: string; bio: string; education: string; expertise: string; image_url: string | null; status: "draft" | "published"; sort_order: number; updated_at: string; created_at: string };
        Insert: Partial<Database["public"]["Tables"]["professionals"]["Row"]> & Pick<Database["public"]["Tables"]["professionals"]["Row"], "slug" | "full_name">;
        Update: Partial<Database["public"]["Tables"]["professionals"]["Row"]>;
        Relationships: [];
      };
      experience_items: {
        Row: { id: string; slug: string; title: string; situation: string; approach: string; legal_area: string; year: number | null; description: string; status: "draft" | "published"; sort_order: number; updated_at: string; created_at: string };
        Insert: Partial<Database["public"]["Tables"]["experience_items"]["Row"]> & Pick<Database["public"]["Tables"]["experience_items"]["Row"], "slug" | "title">;
        Update: Partial<Database["public"]["Tables"]["experience_items"]["Row"]>;
        Relationships: [];
      };
      seo_settings: {
        Row: { page_key: "home" | "about" | "practices" | "insight" | "contact"; title: string; description: string; canonical_path: string; og_image: string | null; updated_at: string };
        Insert: Partial<Database["public"]["Tables"]["seo_settings"]["Row"]> & Pick<Database["public"]["Tables"]["seo_settings"]["Row"], "page_key" | "title" | "description">;
        Update: Partial<Database["public"]["Tables"]["seo_settings"]["Row"]>;
        Relationships: [];
      };
      site_settings: {
        Row: { setting_key: string; setting_value: string; updated_at: string };
        Insert: { setting_key: string; setting_value: string };
        Update: Partial<{ setting_key: string; setting_value: string }>;
        Relationships: [];
      };
      webinars: {
        Row: { id: string; slug: string; title: string; starts_at: string; speaker: string; poster_url: string | null; registration_url: string | null; status: "draft" | "published"; sort_order: number; created_at: string; updated_at: string };
        Insert: Partial<Database["public"]["Tables"]["webinars"]["Row"]> & Pick<Database["public"]["Tables"]["webinars"]["Row"], "slug" | "title" | "starts_at" | "speaker">;
        Update: Partial<Database["public"]["Tables"]["webinars"]["Row"]>;
        Relationships: [];
      };
      media_assets: {
        Row: { path: string; display_name: string; alt_text: string; created_at: string; updated_at: string };
        Insert: { path: string; display_name: string; alt_text?: string };
        Update: Partial<{ display_name: string; alt_text: string }>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: { is_admin: { Args: Record<string, never>; Returns: boolean } };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
