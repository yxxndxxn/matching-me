/**
 * Supabase 데이터베이스 타입 정의
 * docs/database/supabase-schema.sql 및 docs/database/db-schema.md와 동기화
 */

import type {
  Chronotype,
  Dormitory,
  Gender,
  Grade,
  MajorCategory,
  SleepingHabit,
} from "@/lib/domain/options";

export type GenderType = Gender;
export type MajorCategoryType = MajorCategory;
export type DormitoryType = Dormitory;
export type ChronotypeType = Chronotype;
export type SleepingHabitType = SleepingHabit;

export type { Grade };

// supabase-js 제네릭(createClient<Database>)이 요구하는 전체 스키마 형태.
// Relationships는 PostgREST embed(`select("*, profiles(*)")`) 타입 추론에 사용된다.
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: ProfileInsert;
        Update: ProfileUpdate;
        Relationships: [];
      };
      matching_posts: {
        Row: MatchingPostRow;
        Insert: MatchingPostInsert;
        Update: MatchingPostUpdate;
        Relationships: [
          {
            foreignKeyName: "matching_posts_user_id_profiles_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      view_logs: {
        Row: ViewLogRow;
        Insert: ViewLogInsert;
        Update: ViewLogUpdate;
        Relationships: [
          {
            foreignKeyName: "view_logs_viewed_post_id_fkey";
            columns: ["viewed_post_id"];
            isOneToOne: false;
            referencedRelation: "matching_posts";
            referencedColumns: ["id"];
          },
        ];
      };
      bookmarks: {
        Row: BookmarkRow;
        Insert: BookmarkInsert;
        Update: BookmarkUpdate;
        Relationships: [
          {
            foreignKeyName: "bookmarks_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "matching_posts";
            referencedColumns: ["id"];
          },
        ];
      };
      daily_limits: {
        Row: DailyLimitRow;
        Insert: DailyLimitInsert;
        Update: DailyLimitUpdate;
        Relationships: [];
      };
      pair_ai_summaries: {
        Row: PairAiSummaryRow;
        Insert: PairAiSummaryInsert;
        Update: PairAiSummaryUpdate;
        Relationships: [
          {
            foreignKeyName: "pair_ai_summaries_target_post_id_fkey";
            columns: ["target_post_id"];
            isOneToOne: false;
            referencedRelation: "matching_posts";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: {
      gender_type: GenderType;
      major_category_type: MajorCategoryType;
      dormitory_type: DormitoryType;
      chronotype_type: ChronotypeType;
      sleeping_habit_type: SleepingHabitType;
    };
    CompositeTypes: { [_ in never]: never };
  };
}

// --- profiles (snake_case = DB 컬럼) ---
export type ProfileRow = {
  id: string;
  name: string;
  gender: GenderType;
  major_category: MajorCategoryType;
  grade: Grade;
  dormitory: DormitoryType;
  other_contact: string | null;
  contact: string | null;
  chronotype: ChronotypeType | null;
  sleeping_habit: SleepingHabitType;
  smoking: boolean;
  cleanliness: number | null;
  noise_sensitivity: number | null;
  introduction: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export type ProfileInsert = Omit<ProfileRow, "created_at" | "updated_at"> & {
  created_at?: string;
  updated_at?: string;
};

export type ProfileUpdate = Partial<Omit<ProfileRow, "id" | "created_at">> & {
  updated_at?: string;
};

// --- matching_posts ---
export type MatchingPostRow = {
  id: string;
  user_id: string;
  dormitory: DormitoryType;
  ai_summary: string | null;
  match_score: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type MatchingPostInsert = Omit<MatchingPostRow, "id" | "created_at" | "updated_at"> & {
  id?: string;
  created_at?: string;
  updated_at?: string;
};

export type MatchingPostUpdate = Partial<
  Omit<MatchingPostRow, "id" | "user_id" | "created_at">
> & {
  updated_at?: string;
};

// --- view_logs ---
export type ViewLogRow = {
  id: string;
  viewer_id: string;
  viewed_post_id: string;
  contact_revealed: boolean;
  viewed_at: string;
}

export type ViewLogInsert = Omit<ViewLogRow, "id" | "viewed_at"> & {
  id?: string;
  viewed_at?: string;
};

export type ViewLogUpdate = Partial<Omit<ViewLogRow, "id">>;

// --- bookmarks ---
export type BookmarkRow = {
  id: string;
  user_id: string;
  post_id: string;
  created_at: string;
}

export type BookmarkInsert = Omit<BookmarkRow, "id" | "created_at"> & {
  id?: string;
  created_at?: string;
};

export type BookmarkUpdate = Partial<Omit<BookmarkRow, "id" | "user_id" | "post_id" | "created_at">>;

// --- daily_limits ---
export type DailyLimitRow = {
  id: string;
  user_id: string;
  limit_date: string;
  reveals_used: number;
  updated_at: string;
}

export type DailyLimitInsert = Omit<DailyLimitRow, "id" | "updated_at"> & {
  id?: string;
  updated_at?: string;
};

export type DailyLimitUpdate = Partial<
  Omit<DailyLimitRow, "id" | "user_id" | "limit_date">
> & {
  updated_at?: string;
};

// --- pair_ai_summaries ---
export type PairAiSummaryRow = {
  id: string;
  viewer_id: string;
  target_post_id: string;
  ai_summary: string;
  created_at: string;
}

export type PairAiSummaryInsert = Omit<PairAiSummaryRow, "id" | "created_at"> & {
  id?: string;
  created_at?: string;
};

export type PairAiSummaryUpdate = Partial<
  Omit<PairAiSummaryRow, "id" | "viewer_id" | "target_post_id" | "created_at">
>;
