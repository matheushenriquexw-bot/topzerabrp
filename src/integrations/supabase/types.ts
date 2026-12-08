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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      cloud_whitelist: {
        Row: {
          ativo: boolean
          data_liberacao: string
          expires_at: string | null
          id: number
          max_servers: number
          nick: string
          order_id: string | null
          pago: boolean
          produto: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          data_liberacao?: string
          expires_at?: string | null
          id?: never
          max_servers?: number
          nick: string
          order_id?: string | null
          pago?: boolean
          produto: string
          user_id?: string | null
        }
        Update: {
          ativo?: boolean
          data_liberacao?: string
          expires_at?: string | null
          id?: never
          max_servers?: number
          nick?: string
          order_id?: string | null
          pago?: boolean
          produto?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cloud_whitelist_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "store_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          discord_id: string | null
          discord_username: string | null
          display_name: string
          email: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          discord_id?: string | null
          discord_username?: string | null
          display_name?: string
          email?: string | null
          id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          discord_id?: string | null
          discord_username?: string | null
          display_name?: string
          email?: string | null
          id?: string
        }
        Relationships: []
      }
      store_blocks: {
        Row: {
          created_at: string
          nick: string | null
          reason: string
          target: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          nick?: string | null
          reason?: string
          target: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          nick?: string | null
          reason?: string
          target?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "store_blocks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      store_downloads: {
        Row: {
          file_name: string
          key: string
          path: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          file_name: string
          key: string
          path: string
          updated_at?: string
        }
        Update: {
          file_name?: string
          key?: string
          path?: string
          updated_at?: string
        }
        Relationships: []
      }
      store_orders: {
        Row: {
          created_at: string
          duration_days: number | null
          expires_at: string | null
          hidden_at: string | null
          id: string
          max_servers: number
          nick: string
          payment_attempt: number
          payment_id: string | null
          payment_method: string
          pix_code: string | null
          pix_image: string | null
          plan_id: string
          plan_name: string
          preference_id: string | null
          price_cents: number
          server: string
          source: string
          status: Database["public"]["Enums"]["order_status"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_days?: number | null
          expires_at?: string | null
          hidden_at?: string | null
          id?: string
          max_servers?: number
          nick: string
          payment_attempt?: number
          payment_id?: string | null
          payment_method?: string
          pix_code?: string | null
          pix_image?: string | null
          plan_id: string
          plan_name: string
          preference_id?: string | null
          price_cents: number
          server?: string
          source?: string
          status?: Database["public"]["Enums"]["order_status"]
          user_id: string
        }
        Update: {
          created_at?: string
          duration_days?: number | null
          expires_at?: string | null
          hidden_at?: string | null
          id?: string
          max_servers?: number
          nick?: string
          payment_attempt?: number
          payment_id?: string | null
          payment_method?: string
          pix_code?: string | null
          pix_image?: string | null
          plan_id?: string
          plan_name?: string
          preference_id?: string | null
          price_cents?: number
          server?: string
          source?: string
          status?: Database["public"]["Enums"]["order_status"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_orders_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "store_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      store_plans: {
        Row: {
          description: string
          duration_days: number | null
          extra_nick_cents: number
          features: string[]
          id: string
          max_servers: number
          name: string
          price_cents: number
          published: boolean
        }
        ComputedFields: never
        Insert: {
          description: string
          duration_days?: number | null
          extra_nick_cents?: number
          features?: string[]
          id?: string
          max_servers?: number
          name: string
          price_cents: number
          published?: boolean
        }
        Update: {
          description?: string
          duration_days?: number | null
          extra_nick_cents?: number
          features?: string[]
          id?: string
          max_servers?: number
          name?: string
          price_cents?: number
          published?: boolean
        }
        Relationships: []
      }
      trial_claims: {
        Row: {
          created_at: string
          id: string
          ip_hash: string
          nick: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ip_hash: string
          nick: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          ip_hash?: string
          nick?: string
          user_id?: string
        }
        Relationships: []
      }
      trial_requests: {
        Row: {
          created_at: string
          decided_at: string | null
          id: string
          nick: string
          server: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decided_at?: string | null
          id?: string
          nick: string
          server: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          id?: string
          nick?: string
          server?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      whitelist_servers: {
        Row: {
          created_at: string
          id: number
          nick: string
          server: string
          updated_at: string
          whitelist_id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          nick: string
          server: string
          updated_at?: string
          whitelist_id: number
        }
        Update: {
          created_at?: string
          id?: never
          nick?: string
          server?: string
          updated_at?: string
          whitelist_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "whitelist_servers_whitelist_id_fkey"
            columns: ["whitelist_id"]
            isOneToOne: false
            referencedRelation: "cloud_whitelist"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_adjust_store_access: {
        Args: { p_days: number; p_id: number }
        Returns: undefined
      }
      bind_store_server: {
        Args: { p_id: number; p_nick: string; p_server: string; p_user: string }
        Returns: undefined
      }
      check_topzera_nick: {
        Args: { p_nick: string; p_server?: string }
        Returns: boolean
      }
      claim_store_trial: {
        Args: {
          p_ip: string
          p_nick: string
          p_server?: string
          p_user: string
        }
        Returns: undefined
      }
      confirm_store_payment: {
        Args: {
          p_cents: number
          p_currency: string
          p_order: string
          p_payment: string
          p_status: string
        }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      store_is_blocked: {
        Args: { p_nick: string; p_user: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
      order_status: "pending" | "paid" | "refunded" | "charged_back"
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
    Enums: {
      app_role: ["admin", "user"],
      order_status: ["pending", "paid", "refunded", "charged_back"],
    },
  },
} as const
