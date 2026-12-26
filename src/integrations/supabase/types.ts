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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      alert_logs: {
        Row: {
          channel: string
          check_type: string
          from_status: string | null
          id: string
          payload: Json | null
          sent_at: string
          site_id: string
          to_status: string
        }
        ComputedFields: never
        Insert: {
          channel: string
          check_type: string
          from_status?: string | null
          id?: string
          payload?: Json | null
          sent_at?: string
          site_id: string
          to_status: string
        }
        Update: {
          channel?: string
          check_type?: string
          from_status?: string | null
          id?: string
          payload?: Json | null
          sent_at?: string
          site_id?: string
          to_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "alert_logs_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_reports: {
        Row: {
          confidence: number | null
          created_at: string
          diagnosis: string
          id: string
          severity: string
          site_id: string
          suggested_fixes: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          confidence?: number | null
          created_at?: string
          diagnosis: string
          id?: string
          severity: string
          site_id: string
          suggested_fixes?: NonNullable<Json>
        }
        Update: {
          confidence?: number | null
          created_at?: string
          diagnosis?: string
          id?: string
          severity?: string
          site_id?: string
          suggested_fixes?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "audit_reports_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          created_at: string
          id: string
          metadata: NonNullable<Json>
          name: string
          path: string
          site_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          name: string
          path?: string
          site_id: string
        }
        Update: {
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          name?: string
          path?: string
          site_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      monitor_checks: {
        Row: {
          check_type: string
          checked_at: string
          error: string | null
          http_code: number | null
          id: string
          latency_ms: number | null
          site_id: string
          ssl_days_left: number | null
          status: string
        }
        ComputedFields: never
        Insert: {
          check_type: string
          checked_at?: string
          error?: string | null
          http_code?: number | null
          id?: string
          latency_ms?: number | null
          site_id: string
          ssl_days_left?: number | null
          status: string
        }
        Update: {
          check_type?: string
          checked_at?: string
          error?: string | null
          http_code?: number | null
          id?: string
          latency_ms?: number | null
          site_id?: string
          ssl_days_left?: number | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "monitor_checks_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      page_views: {
        Row: {
          browser: string
          country: string
          country_flag: string
          created_at: string
          device: string
          duration_seconds: number
          id: string
          is_bounce: boolean
          path: string
          referrer: string
          session_id: string
          site_id: string
        }
        ComputedFields: never
        Insert: {
          browser?: string
          country?: string
          country_flag?: string
          created_at?: string
          device?: string
          duration_seconds?: number
          id?: string
          is_bounce?: boolean
          path?: string
          referrer?: string
          session_id?: string
          site_id: string
        }
        Update: {
          browser?: string
          country?: string
          country_flag?: string
          created_at?: string
          device?: string
          duration_seconds?: number
          id?: string
          is_bounce?: boolean
          path?: string
          referrer?: string
          session_id?: string
          site_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "page_views_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount_kes: number
          created_at: string
          id: string
          method: string
          mpesa_code: string
          paybill_number: string
          phone: string | null
          plan: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_kes: number
          created_at?: string
          id?: string
          method?: string
          mpesa_code: string
          paybill_number?: string
          phone?: string | null
          plan: string
          status?: string
          user_id: string
        }
        Update: {
          amount_kes?: number
          created_at?: string
          id?: string
          method?: string
          mpesa_code?: string
          paybill_number?: string
          phone?: string | null
          plan?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      sites: {
        Row: {
          created_at: string
          domain: string
          id: string
          name: string
          site_key: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          domain: string
          id?: string
          name: string
          site_key?: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          domain?: string
          id?: string
          name?: string
          site_key?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          created_at: string
          expires_at: string | null
          id: string
          plan: string
          price_kes: number
          started_at: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string | null
          id?: string
          plan?: string
          price_kes?: number
          started_at?: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          id?: string
          plan?: string
          price_kes?: number
          started_at?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      track_rate_limits: {
        Row: {
          ip_hash: string
          request_count: number
          site_key: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          ip_hash: string
          request_count?: number
          site_key: string
          window_start: string
        }
        Update: {
          ip_hash?: string
          request_count?: number
          site_key?: string
          window_start?: string
        }
        Relationships: []
      }
    }
    Views: {
      monitor_health_daily: {
        Row: {
          check_date: string | null
          site_id: string | null
          status: string | null
          status_count: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "monitor_checks_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      check_track_rate_limit: {
        Args: { p_ip_hash: string; p_limit?: number; p_site_key: string }
        Returns: boolean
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
