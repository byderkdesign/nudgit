// Gegenereerd uit Supabase. Regenereer na elke migratie met: npm run db:types
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      cases: {
        Row: {
          sector: string | null;
          project_type: string | null;
          duration: string | null;
          problem: string | null;
          approach: string | null;
          role: string | null;
          id: string;
          user_id: string;
          title: string;
          client_name: string | null;
          website_url: string | null;
          status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          sector?: string | null;
          project_type?: string | null;
          duration?: string | null;
          problem?: string | null;
          approach?: string | null;
          role?: string | null;
          id?: string;
          user_id?: string;
          title: string;
          client_name?: string | null;
          website_url?: string | null;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          sector?: string | null;
          project_type?: string | null;
          duration?: string | null;
          problem?: string | null;
          approach?: string | null;
          role?: string | null;
          id?: string;
          user_id?: string;
          title?: string;
          client_name?: string | null;
          website_url?: string | null;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      case_images: {
        Row: {
          id: string;
          case_id: string;
          user_id: string;
          kind: string;
          path: string;
          width: number;
          height: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          case_id: string;
          user_id?: string;
          kind: string;
          path: string;
          width: number;
          height: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          case_id?: string;
          user_id?: string;
          kind?: string;
          path?: string;
          width?: number;
          height?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "case_images_case_id_fkey";
            columns: ["case_id"];
            isOneToOne: false;
            referencedRelation: "cases";
            referencedColumns: ["id"];
          },
        ];
      };
      case_results: {
        Row: {
          id: string;
          case_id: string;
          user_id: string;
          label: string;
          unit: string;
          before_value: number;
          after_value: number;
          higher_is_better: boolean;
          period: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          case_id: string;
          user_id?: string;
          label: string;
          unit?: string;
          before_value: number;
          after_value: number;
          higher_is_better?: boolean;
          period?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          case_id?: string;
          user_id?: string;
          label?: string;
          unit?: string;
          before_value?: number;
          after_value?: number;
          higher_is_better?: boolean;
          period?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "case_results_case_id_fkey";
            columns: ["case_id"];
            isOneToOne: false;
            referencedRelation: "cases";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          disabled_case_fields: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          disabled_case_fields?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          disabled_case_fields?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

type PublicSchema = Database["public"];

export type Tables<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Row"];
export type TablesInsert<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Update"];
