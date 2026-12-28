export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      achievements: {
        Row: {
          created_at: string | null
          description: string | null
          description_ar: string | null
          icon: string | null
          id: string
          name: string
          name_ar: string
          points_reward: number | null
          requirement_type: string
          requirement_value: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          description_ar?: string | null
          icon?: string | null
          id?: string
          name: string
          name_ar: string
          points_reward?: number | null
          requirement_type: string
          requirement_value?: number | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          description_ar?: string | null
          icon?: string | null
          id?: string
          name?: string
          name_ar?: string
          points_reward?: number | null
          requirement_type?: string
          requirement_value?: number | null
        }
        Relationships: []
      }
      community_products: {
        Row: {
          barcode: string | null
          brand: string | null
          created_at: string | null
          halal_votes: number | null
          haram_votes: number | null
          id: string
          image_url: string | null
          product_name: string
          status: string | null
          suspicious_votes: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          barcode?: string | null
          brand?: string | null
          created_at?: string | null
          halal_votes?: number | null
          haram_votes?: number | null
          id?: string
          image_url?: string | null
          product_name: string
          status?: string | null
          suspicious_votes?: number | null
          user_id: string
        }
        Update: {
          barcode?: string | null
          brand?: string | null
          created_at?: string | null
          halal_votes?: number | null
          haram_votes?: number | null
          id?: string
          image_url?: string | null
          product_name?: string
          status?: string | null
          suspicious_votes?: number | null
          user_id?: string
        }
        Relationships: []
      }
      community_votes: {
        Row: {
          created_at: string | null
          id: string
          product_id: string
          user_id: string
          vote: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          product_id: string
          user_id: string
          vote: string
        }
        Update: {
          created_at?: string | null
          id?: string
          product_id?: string
          user_id?: string
          vote?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_votes_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "community_products"
            referencedColumns: ["id"]
          },
        ]
      }
      favorites: {
        Row: {
          created_at: string | null
          halal_status: string | null
          id: string
          image_url: string | null
          product_name: string
          result_data: Json | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          halal_status?: string | null
          id?: string
          image_url?: string | null
          product_name: string
          result_data?: Json | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          halal_status?: string | null
          id?: string
          image_url?: string | null
          product_name?: string
          result_data?: Json | null
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          icon: string | null
          id: string
          link: string | null
          read: boolean
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          link?: string | null
          read?: boolean
          title: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          link?: string | null
          read?: boolean
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          analysis_cache: Json | null
          barcode: string
          brand: string | null
          category: string | null
          created_at: string | null
          id: string
          image_url: string | null
          ingredients_text: string | null
          name: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          analysis_cache?: Json | null
          barcode: string
          brand?: string | null
          category?: string | null
          created_at?: string | null
          id?: string
          image_url?: string | null
          ingredients_text?: string | null
          name: string
          updated_at?: string | null
        }
        Update: {
          analysis_cache?: Json | null
          barcode?: string
          brand?: string | null
          category?: string | null
          created_at?: string | null
          id?: string
          image_url?: string | null
          ingredients_text?: string | null
          name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          country: string | null
          created_at: string | null
          display_name: string | null
          id: string
          preferred_language: string | null
          referral_code: string | null
          referred_by: string | null
          subscription_tier: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          country?: string | null
          created_at?: string | null
          display_name?: string | null
          id?: string
          preferred_language?: string | null
          referral_code?: string | null
          referred_by?: string | null
          subscription_tier?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          country?: string | null
          created_at?: string | null
          display_name?: string | null
          id?: string
          preferred_language?: string | null
          referral_code?: string | null
          referred_by?: string | null
          subscription_tier?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          created_at: string
          id: string
          points_awarded: number
          referred_user_id: string
          referrer_id: string
          rewarded: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          points_awarded?: number
          referred_user_id: string
          referrer_id: string
          rewarded?: boolean
        }
        Update: {
          created_at?: string
          id?: string
          points_awarded?: number
          referred_user_id?: string
          referrer_id?: string
          rewarded?: boolean
        }
        Relationships: []
      }
      reward_claims: {
        Row: {
          claim_date: string
          claim_key: string
          created_at: string
          id: string
          kind: string
          label: string | null
          points_awarded: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          claim_date?: string
          claim_key?: string
          created_at?: string
          id?: string
          kind: string
          label?: string | null
          points_awarded?: number
          user_id: string
        }
        Update: {
          claim_date?: string
          claim_key?: string
          created_at?: string
          id?: string
          kind?: string
          label?: string | null
          points_awarded?: number
          user_id?: string
        }
        Relationships: []
      }
      scan_certificates: {
        Row: {
          created_at: string
          halal_status: string | null
          id: string
          overall_score: number | null
          product_name: string
          scan_id: string
          scanned_at: string
          token: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          halal_status?: string | null
          id?: string
          overall_score?: number | null
          product_name: string
          scan_id: string
          scanned_at: string
          token?: string
          user_id: string
        }
        Update: {
          created_at?: string
          halal_status?: string | null
          id?: string
          overall_score?: number | null
          product_name?: string
          scan_id?: string
          scanned_at?: string
          token?: string
          user_id?: string
        }
        Relationships: []
      }
      scan_history: {
        Row: {
          created_at: string | null
          halal_status: string | null
          id: string
          image_url: string | null
          overall_score: number | null
          product_name: string
          result_data: Json | null
          server_verified: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          halal_status?: string | null
          id?: string
          image_url?: string | null
          overall_score?: number | null
          product_name: string
          result_data?: Json | null
          server_verified?: boolean
          user_id: string
        }
        Update: {
          created_at?: string | null
          halal_status?: string | null
          id?: string
          image_url?: string | null
          overall_score?: number | null
          product_name?: string
          result_data?: Json | null
          server_verified?: boolean
          user_id?: string
        }
        Relationships: []
      }
      scan_limits: {
        Row: {
          count: number
          created_at: string
          id: string
          scan_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          created_at?: string
          id?: string
          scan_date?: string
          user_id: string
        }
        Update: {
          count?: number
          created_at?: string
          id?: string
          scan_date?: string
          user_id?: string
        }
        Relationships: []
      }
      share_logs: {
        Row: {
          created_at: string
          id: string
          platform: string
          points_awarded: number
          product_name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          platform: string
          points_awarded?: number
          product_name: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          platform?: string
          points_awarded?: number
          product_name?: string
          user_id?: string
        }
        Relationships: []
      }
      user_achievements: {
        Row: {
          achievement_id: string
          earned_at: string | null
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          achievement_id: string
          earned_at?: string | null
          id?: string
          user_id: string
        }
        Update: {
          achievement_id?: string
          earned_at?: string | null
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_achievements_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
        ]
      }
      scan_reward_events: {
        Row: { created_at: string; id: string; points_awarded: number; reward_date: string; scan_fingerprint: string; user_id: string }
        Insert: { created_at?: string; id?: string; points_awarded?: number; reward_date: string; scan_fingerprint: string; user_id: string }
        Update: { created_at?: string; id?: string; points_awarded?: number; reward_date?: string; scan_fingerprint?: string; user_id?: string }
        Relationships: []
      }
      user_points: {
        Row: {
          created_at: string | null
          id: string
          last_active_date: string | null
          level: number | null
          points: number | null
          streak_days: number | null
          total_scans: number | null
          total_shares: number | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          last_active_date?: string | null
          level?: number | null
          points?: number | null
          streak_days?: number | null
          total_scans?: number | null
          total_shares?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          last_active_date?: string | null
          level?: number | null
          points?: number | null
          streak_days?: number | null
          total_scans?: number | null
          total_shares?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      public_profiles: {
        Row: {
          avatar_url: string | null
          country: string | null
          created_at: string | null
          display_name: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          country?: string | null
          created_at?: string | null
          display_name?: string | null
          user_id?: string | null
        }
        Update: {
          avatar_url?: string | null
          country?: string | null
          created_at?: string | null
          display_name?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      award_referral_if_eligible: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      award_share_points: {
        Args: { _platform: string; _product_name: string }
        Returns: Json
      }
      claim_challenge: { Args: { _challenge_id: string }; Returns: Json }
      claim_daily_checkin: { Args: Record<PropertyKey, never>; Returns: Json }
      claim_daily_spin: { Args: Record<PropertyKey, never>; Returns: Json }
      claim_quiz: { Args: { _answer: number; _quiz_id: string }; Returns: Json }
      consume_scan: {
        Args: { _limit?: number; _user_id: string }
        Returns: Json
      }
      generate_referral_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_public_leaderboard: {
        Args: Record<PropertyKey, never>
        Returns: {
          level: number
          points: number
          rank: number
        }[]
      }
      grant_reward: {
        Args: { _key: string; _kind: string; _label: string; _points: number }
        Returns: Json
      }
      grant_subscription_bonus: {
        Args: {
          _points: number
          _subscription_id: string
          _tier: string
          _user_id: string
        }
        Returns: Json
      }
      issue_scan_certificate: { Args: { _scan_id: string }; Returns: string }
      verify_scan_certificate: {
        Args: { _token: string }
        Returns: {
          halal_status: string
          issued_at: string
          overall_score: number
          product_name: string
          scanned_at: string
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
