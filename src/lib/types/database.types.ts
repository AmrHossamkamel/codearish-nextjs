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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      challenge_submissions: {
        Row: {
          challenge_id: string
          id: number
          passed: boolean
          passed_tests: number
          submitted_css: string
          submitted_html: string
          submitted_js: string
          total_tests: number
          track_id: string
          updated_at: string
          user_id: string
          xp_earned: number
        }
        ComputedFields: never
        Insert: {
          challenge_id: string
          id?: never
          passed?: boolean
          passed_tests?: number
          submitted_css?: string
          submitted_html?: string
          submitted_js?: string
          total_tests?: number
          track_id: string
          updated_at?: string
          user_id: string
          xp_earned?: number
        }
        Update: {
          challenge_id?: string
          id?: never
          passed?: boolean
          passed_tests?: number
          submitted_css?: string
          submitted_html?: string
          submitted_js?: string
          total_tests?: number
          track_id?: string
          updated_at?: string
          user_id?: string
          xp_earned?: number
        }
        Relationships: [
          {
            foreignKeyName: "challenge_submissions_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "coding_challenges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_submissions_track_id_fkey"
            columns: ["track_id"]
            isOneToOne: false
            referencedRelation: "tracks"
            referencedColumns: ["id"]
          },
        ]
      }
      coding_challenges: {
        Row: {
          created_at: string
          hint: string
          id: string
          lesson_id: string
          prompt: string
          solution_css: string
          solution_html: string
          solution_js: string
          starter_css: string
          starter_html: string
          starter_js: string
          tests: NonNullable<Json>
          track_id: string
          xp_reward: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          hint?: string
          id: string
          lesson_id: string
          prompt: string
          solution_css?: string
          solution_html?: string
          solution_js?: string
          starter_css?: string
          starter_html?: string
          starter_js?: string
          tests?: NonNullable<Json>
          track_id: string
          xp_reward?: number
        }
        Update: {
          created_at?: string
          hint?: string
          id?: string
          lesson_id?: string
          prompt?: string
          solution_css?: string
          solution_html?: string
          solution_js?: string
          starter_css?: string
          starter_html?: string
          starter_js?: string
          tests?: NonNullable<Json>
          track_id?: string
          xp_reward?: number
        }
        Relationships: [
          {
            foreignKeyName: "coding_challenges_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coding_challenges_track_id_fkey"
            columns: ["track_id"]
            isOneToOne: false
            referencedRelation: "tracks"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_comments: {
        Row: {
          author_name: string
          author_role: string
          body: string
          created_at: string
          id: number
          lesson_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          author_name?: string
          author_role?: string
          body: string
          created_at?: string
          id?: never
          lesson_id: string
          user_id: string
        }
        Update: {
          author_name?: string
          author_role?: string
          body?: string
          created_at?: string
          id?: never
          lesson_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_comments_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_notes: {
        Row: {
          content: string
          id: number
          lesson_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          id?: never
          lesson_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          id?: never
          lesson_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_notes_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_progress: {
        Row: {
          completed_at: string
          id: number
          lesson_id: string
          track_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          id?: never
          lesson_id: string
          track_id: string
          user_id: string
        }
        Update: {
          completed_at?: string
          id?: never
          lesson_id?: string
          track_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_progress_track_id_fkey"
            columns: ["track_id"]
            isOneToOne: false
            referencedRelation: "tracks"
            referencedColumns: ["id"]
          },
        ]
      }
      lessons: {
        Row: {
          code: string
          code_title: string
          created_at: string
          duration: string
          id: string
          playground_css: string
          playground_html: string
          playground_js: string
          points: NonNullable<Json>
          sort_order: number
          summary: string
          title: string
          track_id: string
        }
        ComputedFields: never
        Insert: {
          code?: string
          code_title?: string
          created_at?: string
          duration?: string
          id: string
          playground_css?: string
          playground_html?: string
          playground_js?: string
          points?: NonNullable<Json>
          sort_order?: number
          summary?: string
          title: string
          track_id: string
        }
        Update: {
          code?: string
          code_title?: string
          created_at?: string
          duration?: string
          id?: string
          playground_css?: string
          playground_html?: string
          playground_js?: string
          points?: NonNullable<Json>
          sort_order?: number
          summary?: string
          title?: string
          track_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lessons_track_id_fkey"
            columns: ["track_id"]
            isOneToOne: false
            referencedRelation: "tracks"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string
          id: string
          preferred_track: string
          role: string
          university: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string
          id: string
          preferred_track?: string
          role?: string
          university?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
          preferred_track?: string
          role?: string
          university?: string
          updated_at?: string
        }
        Relationships: []
      }
      quiz_questions: {
        Row: {
          answer_index: number
          created_at: string
          explanation: string
          id: number
          options: NonNullable<Json>
          question: string
          question_type: string
          sort_order: number
          track_id: string
        }
        ComputedFields: never
        Insert: {
          answer_index: number
          created_at?: string
          explanation?: string
          id?: never
          options: NonNullable<Json>
          question: string
          question_type?: string
          sort_order?: number
          track_id: string
        }
        Update: {
          answer_index?: number
          created_at?: string
          explanation?: string
          id?: never
          options?: NonNullable<Json>
          question?: string
          question_type?: string
          sort_order?: number
          track_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_questions_track_id_fkey"
            columns: ["track_id"]
            isOneToOne: false
            referencedRelation: "tracks"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_results: {
        Row: {
          completed_at: string
          id: number
          percentage: number
          score: number
          total_questions: number
          track_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          id?: never
          percentage: number
          score: number
          total_questions: number
          track_id: string
          user_id: string
        }
        Update: {
          completed_at?: string
          id?: never
          percentage?: number
          score?: number
          total_questions?: number
          track_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_results_track_id_fkey"
            columns: ["track_id"]
            isOneToOne: false
            referencedRelation: "tracks"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_snippets: {
        Row: {
          css_code: string
          html_code: string
          id: number
          js_code: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          css_code?: string
          html_code?: string
          id?: never
          js_code?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          css_code?: string
          html_code?: string
          id?: never
          js_code?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      student_inbox: {
        Row: {
          body: string
          created_at: string
          id: number
          is_read: boolean
          sender_name: string
          status_tag: string
          subject: string
          submission_id: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: never
          is_read?: boolean
          sender_name?: string
          status_tag?: string
          subject: string
          submission_id?: number | null
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: never
          is_read?: boolean
          sender_name?: string
          status_tag?: string
          subject?: string
          submission_id?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_inbox_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "written_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      track_videos: {
        Row: {
          created_at: string
          description: string
          duration_label: string
          id: number
          lesson_id: string | null
          sort_order: number
          title: string
          track_id: string
          video_src: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          duration_label?: string
          id?: never
          lesson_id?: string | null
          sort_order?: number
          title: string
          track_id: string
          video_src: string
        }
        Update: {
          created_at?: string
          description?: string
          duration_label?: string
          id?: never
          lesson_id?: string | null
          sort_order?: number
          title?: string
          track_id?: string
          video_src?: string
        }
        Relationships: [
          {
            foreignKeyName: "track_videos_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "track_videos_track_id_fkey"
            columns: ["track_id"]
            isOneToOne: false
            referencedRelation: "tracks"
            referencedColumns: ["id"]
          },
        ]
      }
      tracks: {
        Row: {
          accent_color: string
          created_at: string
          description: string
          has_video: boolean
          icon_text: string
          id: string
          preview_topics: NonNullable<Json>
          short_title: string
          sort_order: number
          title: string
          video_src: string
          video_title: string
        }
        ComputedFields: never
        Insert: {
          accent_color?: string
          created_at?: string
          description?: string
          has_video?: boolean
          icon_text?: string
          id: string
          preview_topics?: NonNullable<Json>
          short_title: string
          sort_order?: number
          title: string
          video_src?: string
          video_title?: string
        }
        Update: {
          accent_color?: string
          created_at?: string
          description?: string
          has_video?: boolean
          icon_text?: string
          id?: string
          preview_topics?: NonNullable<Json>
          short_title?: string
          sort_order?: number
          title?: string
          video_src?: string
          video_title?: string
        }
        Relationships: []
      }
      written_submissions: {
        Row: {
          admin_feedback: string
          admin_score: number | null
          created_at: string
          id: number
          question_id: number
          question_text: string
          reviewed_at: string | null
          reviewed_by: string | null
          score: number | null
          status: string
          student_answer: string
          student_name: string
          track_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_feedback?: string
          admin_score?: number | null
          created_at?: string
          id?: never
          question_id: number
          question_text: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          score?: number | null
          status?: string
          student_answer: string
          student_name?: string
          track_id: string
          user_id: string
        }
        Update: {
          admin_feedback?: string
          admin_score?: number | null
          created_at?: string
          id?: never
          question_id?: number
          question_text?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          score?: number | null
          status?: string
          student_answer?: string
          student_name?: string
          track_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "written_submissions_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "quiz_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "written_submissions_track_id_fkey"
            columns: ["track_id"]
            isOneToOne: false
            referencedRelation: "tracks"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_grade_written_submission: {
        Args: {
          p_feedback: string
          p_score: number
          p_status: string
          p_submission_id: number
        }
        Returns: Json
      }
      get_admin_student_analytics: {
        Args: Record<PropertyKey, never>
        Returns: {
          avg_quiz_pct: number
          challenges_solved: number
          email: string
          full_name: string
          joined_at: string
          lessons_done: number
          preferred_track: string
          quizzes_passed: number
          role: string
          snippets_count: number
          total_xp: number
          university: string
          user_id: string
        }[]
      }
      get_leaderboard: {
        Args: Record<PropertyKey, never>
        Returns: {
          challenges_solved: number
          full_name: string
          lessons_done: number
          quizzes_passed: number
          role: string
          total_xp: number
          university: string
          user_id: string
        }[]
      }
      get_public_catalog_stats: {
        Args: Record<PropertyKey, never>
        Returns: Json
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
