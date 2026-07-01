export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          display_name: string;
          bio: string | null;
          avatar_url: string | null;
          website_url: string | null;
          twitter_handle: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          username: string;
          display_name: string;
          bio?: string | null;
          avatar_url?: string | null;
          website_url?: string | null;
          twitter_handle?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          username?: string;
          display_name?: string;
          bio?: string | null;
          avatar_url?: string | null;
          website_url?: string | null;
          twitter_handle?: string | null;
          created_at?: string;
        };
      };
      products: {
        Row: {
          id: string;
          creator_id: string;
          slug: string;
          name: string;
          tagline: string;
          description: string | null;
          hero_image_url: string | null;
          screenshot_urls: string[];
          video_url: string | null;
          website_url: string | null;
          github_url: string | null;
          pricing_type: string;
          pricing_amount: number | null;
          category: string;
          tags: string[];
          status: string;
          popularity_score: number;
          trend_score: number;
          view_count: number;
          upvote_count: number;
          comment_count: number;
          feedback_count: number;
          share_count: number;
          bookmark_count: number;
          report_count: number;
          avg_rating: number | null;
          published_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          creator_id: string;
          slug: string;
          name: string;
          tagline: string;
          description?: string | null;
          hero_image_url?: string | null;
          screenshot_urls?: string[];
          video_url?: string | null;
          website_url?: string | null;
          github_url?: string | null;
          pricing_type?: string;
          pricing_amount?: number | null;
          category: string;
          tags?: string[];
          status?: string;
          popularity_score?: number;
          trend_score?: number;
          view_count?: number;
          upvote_count?: number;
          comment_count?: number;
          feedback_count?: number;
          share_count?: number;
          bookmark_count?: number;
          report_count?: number;
          avg_rating?: number | null;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          creator_id?: string;
          slug?: string;
          name?: string;
          tagline?: string;
          description?: string | null;
          hero_image_url?: string | null;
          screenshot_urls?: string[];
          video_url?: string | null;
          website_url?: string | null;
          github_url?: string | null;
          pricing_type?: string;
          pricing_amount?: number | null;
          category?: string;
          tags?: string[];
          status?: string;
          popularity_score?: number;
          trend_score?: number;
          view_count?: number;
          upvote_count?: number;
          comment_count?: number;
          feedback_count?: number;
          share_count?: number;
          bookmark_count?: number;
          report_count?: number;
          avg_rating?: number | null;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      feedback: {
        Row: {
          id: string;
          product_id: string;
          user_id: string;
          loved: string | null;
          didnt_work: string | null;
          suggestion: string | null;
          rating: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          user_id: string;
          loved?: string | null;
          didnt_work?: string | null;
          suggestion?: string | null;
          rating: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          user_id?: string;
          loved?: string | null;
          didnt_work?: string | null;
          suggestion?: string | null;
          rating?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      upvotes: {
        Row: {
          product_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          product_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: {
          product_id?: string;
          user_id?: string;
          created_at?: string;
        };
      };
      comments: {
        Row: {
          id: string;
          product_id: string;
          user_id: string;
          parent_id: string | null;
          body: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          user_id: string;
          parent_id?: string | null;
          body: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          user_id?: string;
          parent_id?: string | null;
          body?: string;
          created_at?: string;
        };
      };
      bookmarks: {
        Row: {
          product_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          product_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: {
          product_id?: string;
          user_id?: string;
          created_at?: string;
        };
      };
      product_events: {
        Row: {
          id: string;
          product_id: string;
          user_id: string | null;
          ip_address: string | null;
          event_type: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          user_id?: string | null;
          ip_address?: string | null;
          event_type: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          user_id?: string | null;
          ip_address?: string | null;
          event_type?: string;
          created_at?: string;
        };
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          product_id: string | null;
          data: Json;
          read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: string;
          product_id?: string | null;
          data?: Json;
          read?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          type?: string;
          product_id?: string | null;
          data?: Json;
          read?: boolean;
          created_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
