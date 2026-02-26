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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      blog_posts: {
        Row: {
          author_name: string | null
          category: string | null
          content: string | null
          cover_image_url: string | null
          created_at: string | null
          excerpt: string | null
          id: string
          is_published: boolean | null
          published_at: string | null
          read_time_mins: number | null
          slug: string
          tags: string[] | null
          title: string
        }
        Insert: {
          author_name?: string | null
          category?: string | null
          content?: string | null
          cover_image_url?: string | null
          created_at?: string | null
          excerpt?: string | null
          id?: string
          is_published?: boolean | null
          published_at?: string | null
          read_time_mins?: number | null
          slug: string
          tags?: string[] | null
          title: string
        }
        Update: {
          author_name?: string | null
          category?: string | null
          content?: string | null
          cover_image_url?: string | null
          created_at?: string | null
          excerpt?: string | null
          id?: string
          is_published?: boolean | null
          published_at?: string | null
          read_time_mins?: number | null
          slug?: string
          tags?: string[] | null
          title?: string
        }
        Relationships: []
      }
      bookings: {
        Row: {
          amount: number
          booking_date: string
          booking_ref: string
          booking_time: string
          coupon_code: string | null
          created_at: string | null
          customer_email: string | null
          customer_name: string
          customer_phone: string
          discount_amount: number | null
          duration_minutes: number
          id: string
          loyalty_points_earned: number | null
          loyalty_points_used: number | null
          payment_method: string | null
          payment_status: string | null
          razorpay_order_id: string | null
          razorpay_payment_id: string | null
          reference_image_url: string | null
          reminder_sent: boolean | null
          rescheduled_from: string | null
          service_id: string | null
          special_requests: string | null
          status: string | null
          stylist_id: string | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          amount: number
          booking_date: string
          booking_ref?: string
          booking_time: string
          coupon_code?: string | null
          created_at?: string | null
          customer_email?: string | null
          customer_name: string
          customer_phone: string
          discount_amount?: number | null
          duration_minutes: number
          id?: string
          loyalty_points_earned?: number | null
          loyalty_points_used?: number | null
          payment_method?: string | null
          payment_status?: string | null
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          reference_image_url?: string | null
          reminder_sent?: boolean | null
          rescheduled_from?: string | null
          service_id?: string | null
          special_requests?: string | null
          status?: string | null
          stylist_id?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          amount?: number
          booking_date?: string
          booking_ref?: string
          booking_time?: string
          coupon_code?: string | null
          created_at?: string | null
          customer_email?: string | null
          customer_name?: string
          customer_phone?: string
          discount_amount?: number | null
          duration_minutes?: number
          id?: string
          loyalty_points_earned?: number | null
          loyalty_points_used?: number | null
          payment_method?: string | null
          payment_status?: string | null
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          reference_image_url?: string | null
          reminder_sent?: boolean | null
          rescheduled_from?: string | null
          service_id?: string | null
          special_requests?: string | null
          status?: string | null
          stylist_id?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_rescheduled_from_fkey"
            columns: ["rescheduled_from"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_stylist_id_fkey"
            columns: ["stylist_id"]
            isOneToOne: false
            referencedRelation: "stylists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          attachment_url: string | null
          created_at: string | null
          email: string
          id: string
          is_read: boolean | null
          message: string
          name: string
          phone: string | null
          subject: string | null
        }
        Insert: {
          attachment_url?: string | null
          created_at?: string | null
          email: string
          id?: string
          is_read?: boolean | null
          message: string
          name: string
          phone?: string | null
          subject?: string | null
        }
        Update: {
          attachment_url?: string | null
          created_at?: string | null
          email?: string
          id?: string
          is_read?: boolean | null
          message?: string
          name?: string
          phone?: string | null
          subject?: string | null
        }
        Relationships: []
      }
      coupons: {
        Row: {
          code: string
          discount_type: string
          discount_value: number
          id: string
          is_active: boolean | null
          max_discount: number | null
          max_uses: number | null
          min_order_value: number | null
          used_count: number | null
          valid_from: string | null
          valid_until: string | null
        }
        Insert: {
          code: string
          discount_type: string
          discount_value: number
          id?: string
          is_active?: boolean | null
          max_discount?: number | null
          max_uses?: number | null
          min_order_value?: number | null
          used_count?: number | null
          valid_from?: string | null
          valid_until?: string | null
        }
        Update: {
          code?: string
          discount_type?: string
          discount_value?: number
          id?: string
          is_active?: boolean | null
          max_discount?: number | null
          max_uses?: number | null
          min_order_value?: number | null
          used_count?: number | null
          valid_from?: string | null
          valid_until?: string | null
        }
        Relationships: []
      }
      gallery: {
        Row: {
          before_image_url: string | null
          category: string
          created_at: string | null
          id: string
          image_url: string
          is_featured: boolean | null
          service_id: string | null
          sort_order: number | null
          stylist_id: string | null
          title: string | null
        }
        Insert: {
          before_image_url?: string | null
          category: string
          created_at?: string | null
          id?: string
          image_url: string
          is_featured?: boolean | null
          service_id?: string | null
          sort_order?: number | null
          stylist_id?: string | null
          title?: string | null
        }
        Update: {
          before_image_url?: string | null
          category?: string
          created_at?: string | null
          id?: string
          image_url?: string
          is_featured?: boolean | null
          service_id?: string | null
          sort_order?: number | null
          stylist_id?: string | null
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "gallery_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gallery_stylist_id_fkey"
            columns: ["stylist_id"]
            isOneToOne: false
            referencedRelation: "stylists"
            referencedColumns: ["id"]
          },
        ]
      }
      gift_vouchers: {
        Row: {
          amount: number
          balance: number
          code: string
          created_at: string | null
          expires_at: string | null
          id: string
          is_delivered: boolean | null
          personal_message: string | null
          purchaser_id: string | null
          razorpay_payment_id: string | null
          recipient_email: string
          recipient_name: string
        }
        Insert: {
          amount: number
          balance: number
          code?: string
          created_at?: string | null
          expires_at?: string | null
          id?: string
          is_delivered?: boolean | null
          personal_message?: string | null
          purchaser_id?: string | null
          razorpay_payment_id?: string | null
          recipient_email: string
          recipient_name: string
        }
        Update: {
          amount?: number
          balance?: number
          code?: string
          created_at?: string | null
          expires_at?: string | null
          id?: string
          is_delivered?: boolean | null
          personal_message?: string | null
          purchaser_id?: string | null
          razorpay_payment_id?: string | null
          recipient_email?: string
          recipient_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "gift_vouchers_purchaser_id_fkey"
            columns: ["purchaser_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      loyalty_transactions: {
        Row: {
          booking_id: string | null
          created_at: string | null
          description: string | null
          id: string
          points: number
          type: string
          user_id: string
        }
        Insert: {
          booking_id?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          points: number
          type: string
          user_id: string
        }
        Update: {
          booking_id?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          points?: number
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "loyalty_transactions_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loyalty_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_plans: {
        Row: {
          benefits: string[] | null
          discount_pct: number
          free_services: Json | null
          id: string
          is_active: boolean | null
          is_popular: boolean | null
          name: string
          price_annual: number | null
          price_monthly: number
          slug: string
          tier: string
          welcome_points: number
        }
        Insert: {
          benefits?: string[] | null
          discount_pct: number
          free_services?: Json | null
          id?: string
          is_active?: boolean | null
          is_popular?: boolean | null
          name: string
          price_annual?: number | null
          price_monthly: number
          slug: string
          tier: string
          welcome_points: number
        }
        Update: {
          benefits?: string[] | null
          discount_pct?: number
          free_services?: Json | null
          id?: string
          is_active?: boolean | null
          is_popular?: boolean | null
          name?: string
          price_annual?: number | null
          price_monthly?: number
          slug?: string
          tier?: string
          welcome_points?: number
        }
        Relationships: []
      }
      newsletter_subscribers: {
        Row: {
          discount_sent: boolean | null
          email: string
          first_name: string | null
          id: string
          is_active: boolean | null
          subscribed_at: string | null
        }
        Insert: {
          discount_sent?: boolean | null
          email: string
          first_name?: string | null
          id?: string
          is_active?: boolean | null
          subscribed_at?: string | null
        }
        Update: {
          discount_sent?: boolean | null
          email?: string
          first_name?: string | null
          id?: string
          is_active?: boolean | null
          subscribed_at?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          birthday: string | null
          created_at: string | null
          default_location: string | null
          email: string
          full_name: string
          id: string
          loyalty_points: number | null
          membership_expiry: string | null
          membership_tier: string | null
          notification_email: boolean | null
          notification_push: boolean | null
          notification_sms: boolean | null
          phone: string | null
          push_subscription: Json | null
          referral_code: string | null
          referred_by: string | null
          total_spent: number | null
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          birthday?: string | null
          created_at?: string | null
          default_location?: string | null
          email: string
          full_name: string
          id: string
          loyalty_points?: number | null
          membership_expiry?: string | null
          membership_tier?: string | null
          notification_email?: boolean | null
          notification_push?: boolean | null
          notification_sms?: boolean | null
          phone?: string | null
          push_subscription?: Json | null
          referral_code?: string | null
          referred_by?: string | null
          total_spent?: number | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          birthday?: string | null
          created_at?: string | null
          default_location?: string | null
          email?: string
          full_name?: string
          id?: string
          loyalty_points?: number | null
          membership_expiry?: string | null
          membership_tier?: string | null
          notification_email?: boolean | null
          notification_push?: boolean | null
          notification_sms?: boolean | null
          phone?: string | null
          push_subscription?: Json | null
          referral_code?: string | null
          referred_by?: string | null
          total_spent?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_referred_by_fkey"
            columns: ["referred_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          booking_id: string | null
          created_at: string | null
          helpful_count: number | null
          id: string
          is_approved: boolean | null
          is_verified: boolean | null
          rating: number
          review_images: string[] | null
          review_text: string | null
          service_id: string | null
          stylist_id: string | null
          user_id: string | null
        }
        Insert: {
          booking_id?: string | null
          created_at?: string | null
          helpful_count?: number | null
          id?: string
          is_approved?: boolean | null
          is_verified?: boolean | null
          rating: number
          review_images?: string[] | null
          review_text?: string | null
          service_id?: string | null
          stylist_id?: string | null
          user_id?: string | null
        }
        Update: {
          booking_id?: string | null
          created_at?: string | null
          helpful_count?: number | null
          id?: string
          is_approved?: boolean | null
          is_verified?: boolean | null
          rating?: number
          review_images?: string[] | null
          review_text?: string | null
          service_id?: string | null
          stylist_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_stylist_id_fkey"
            columns: ["stylist_id"]
            isOneToOne: false
            referencedRelation: "stylists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_looks: {
        Row: {
          gallery_id: string
          id: string
          mood_board: string | null
          saved_at: string | null
          user_id: string
        }
        Insert: {
          gallery_id: string
          id?: string
          mood_board?: string | null
          saved_at?: string | null
          user_id: string
        }
        Update: {
          gallery_id?: string
          id?: string
          mood_board?: string | null
          saved_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_looks_gallery_id_fkey"
            columns: ["gallery_id"]
            isOneToOne: false
            referencedRelation: "gallery"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_looks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      service_categories: {
        Row: {
          color_hex: string | null
          description: string | null
          icon: string
          id: string
          image_url: string | null
          is_active: boolean | null
          name: string
          slug: string
          sort_order: number | null
        }
        Insert: {
          color_hex?: string | null
          description?: string | null
          icon: string
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          name: string
          slug: string
          sort_order?: number | null
        }
        Update: {
          color_hex?: string | null
          description?: string | null
          icon?: string
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          name?: string
          slug?: string
          sort_order?: number | null
        }
        Relationships: []
      }
      service_packages: {
        Row: {
          created_at: string | null
          discount_pct: number | null
          id: string
          is_saved: boolean | null
          name: string
          service_ids: string[]
          total_price: number
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          discount_pct?: number | null
          id?: string
          is_saved?: boolean | null
          name: string
          service_ids: string[]
          total_price: number
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          discount_pct?: number | null
          id?: string
          is_saved?: boolean | null
          name?: string
          service_ids?: string[]
          total_price?: number
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "service_packages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          category_id: string
          created_at: string | null
          description: string | null
          duration_minutes: number
          id: string
          image_url: string | null
          is_active: boolean | null
          is_popular: boolean | null
          name: string
          price: number
          slug: string
          sort_order: number | null
          tags: string[] | null
        }
        Insert: {
          category_id: string
          created_at?: string | null
          description?: string | null
          duration_minutes: number
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_popular?: boolean | null
          name: string
          price: number
          slug?: string
          sort_order?: number | null
          tags?: string[] | null
        }
        Update: {
          category_id?: string
          created_at?: string | null
          description?: string | null
          duration_minutes?: number
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_popular?: boolean | null
          name?: string
          price?: number
          slug?: string
          sort_order?: number | null
          tags?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "services_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      stylist_availability: {
        Row: {
          day_of_week: number
          end_time: string
          id: string
          is_active: boolean | null
          slot_duration_mins: number | null
          start_time: string
          stylist_id: string
        }
        Insert: {
          day_of_week: number
          end_time?: string
          id?: string
          is_active?: boolean | null
          slot_duration_mins?: number | null
          start_time?: string
          stylist_id: string
        }
        Update: {
          day_of_week?: number
          end_time?: string
          id?: string
          is_active?: boolean | null
          slot_duration_mins?: number | null
          start_time?: string
          stylist_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stylist_availability_stylist_id_fkey"
            columns: ["stylist_id"]
            isOneToOne: false
            referencedRelation: "stylists"
            referencedColumns: ["id"]
          },
        ]
      }
      stylist_service_map: {
        Row: {
          service_id: string
          stylist_id: string
        }
        Insert: {
          service_id: string
          stylist_id: string
        }
        Update: {
          service_id?: string
          stylist_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stylist_service_map_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stylist_service_map_stylist_id_fkey"
            columns: ["stylist_id"]
            isOneToOne: false
            referencedRelation: "stylists"
            referencedColumns: ["id"]
          },
        ]
      }
      stylists: {
        Row: {
          avatar_url: string | null
          bio: string | null
          certifications: string[] | null
          created_at: string | null
          experience_years: number | null
          id: string
          instagram_url: string | null
          is_available: boolean | null
          is_stylist_of_month: boolean | null
          languages_spoken: string[] | null
          name: string
          portfolio_images: string[] | null
          rating: number | null
          role: string
          sort_order: number | null
          specialities: string[] | null
          total_reviews: number | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          certifications?: string[] | null
          created_at?: string | null
          experience_years?: number | null
          id?: string
          instagram_url?: string | null
          is_available?: boolean | null
          is_stylist_of_month?: boolean | null
          languages_spoken?: string[] | null
          name: string
          portfolio_images?: string[] | null
          rating?: number | null
          role: string
          sort_order?: number | null
          specialities?: string[] | null
          total_reviews?: number | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          certifications?: string[] | null
          created_at?: string | null
          experience_years?: number | null
          id?: string
          instagram_url?: string | null
          is_available?: boolean | null
          is_stylist_of_month?: boolean | null
          languages_spoken?: string[] | null
          name?: string
          portfolio_images?: string[] | null
          rating?: number | null
          role?: string
          sort_order?: number | null
          specialities?: string[] | null
          total_reviews?: number | null
        }
        Relationships: []
      }
      user_memberships: {
        Row: {
          billing_cycle: string | null
          created_at: string | null
          expires_at: string
          id: string
          plan_id: string
          started_at: string | null
          status: string | null
          user_id: string
        }
        Insert: {
          billing_cycle?: string | null
          created_at?: string | null
          expires_at: string
          id?: string
          plan_id: string
          started_at?: string | null
          status?: string | null
          user_id: string
        }
        Update: {
          billing_cycle?: string | null
          created_at?: string | null
          expires_at?: string
          id?: string
          plan_id?: string
          started_at?: string | null
          status?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_memberships_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "membership_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_memberships_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      waitlist: {
        Row: {
          created_at: string | null
          desired_date: string
          desired_time: string | null
          id: string
          is_notified: boolean | null
          position: number | null
          service_id: string
          stylist_id: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          desired_date: string
          desired_time?: string | null
          id?: string
          is_notified?: boolean | null
          position?: number | null
          service_id: string
          stylist_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          desired_date?: string
          desired_time?: string | null
          id?: string
          is_notified?: boolean | null
          position?: number | null
          service_id?: string
          stylist_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waitlist_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waitlist_stylist_id_fkey"
            columns: ["stylist_id"]
            isOneToOne: false
            referencedRelation: "stylists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waitlist_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
