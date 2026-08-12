// Hand-authored to match supabase/migrations/*.sql for Step 2.
// Once a real Supabase project is linked, replace this file by running:
//   npm run db:types
// New tables added in later steps (resources, cbt, chat, etc.) will
// extend this Database type the same way.

export type UserRole = "student" | "tutor" | "admin";
export type UserStatus = "pending" | "approved" | "rejected" | "suspended";
export type ThemeColor =
  | "indigo"
  | "red"
  | "green"
  | "orange"
  | "pink"
  | "yellow"
  | "teal"
  | "purple";
export type ChatWallpaperType = "default" | "builtin" | "custom";

export interface Database {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string;
          slug: string;
          name: string;
          logo_url: string | null;
          primary_color: string;
          secondary_color: string;
          accent_color: string;
          max_admin_seats: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["organizations"]["Row"]> & {
          slug: string;
          name: string;
        };
        Update: Partial<Database["public"]["Tables"]["organizations"]["Row"]>;
      };
      departments: {
        Row: {
          id: string;
          organization_id: string;
          name: string;
          code: string;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["departments"]["Row"]> & {
          organization_id: string;
          name: string;
          code: string;
        };
        Update: Partial<Database["public"]["Tables"]["departments"]["Row"]>;
      };
      courses: {
        Row: {
          id: string;
          organization_id: string;
          department_id: string | null;
          name: string;
          code: string;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["courses"]["Row"]> & {
          organization_id: string;
          name: string;
          code: string;
        };
        Update: Partial<Database["public"]["Tables"]["courses"]["Row"]>;
      };
      profiles: {
        Row: {
          id: string;
          organization_id: string;
          role: UserRole;
          status: UserStatus;
          full_name: string;
          email: string;
          phone: string | null;
          avatar_url: string | null;
          department_id: string | null;
          level: string | null;
          approved_by: string | null;
          approved_at: string | null;
          rejected_reason: string | null;
          suspended_reason: string | null;
          theme_color: ThemeColor;
          chat_wallpaper_type: ChatWallpaperType;
          chat_wallpaper_value: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: never; // rows are created only by the handle_new_user() trigger
        Update: Partial<
          Pick<
            Database["public"]["Tables"]["profiles"]["Row"],
            | "full_name"
            | "phone"
            | "avatar_url"
            | "department_id"
            | "level"
            | "role"
            | "status"
            | "approved_by"
            | "approved_at"
            | "rejected_reason"
            | "suspended_reason"
            | "theme_color"
            | "chat_wallpaper_type"
            | "chat_wallpaper_value"
          >
        >;
      };
      contact_messages: {
        Row: {
          id: string;
          organization_id: string;
          name: string;
          email: string;
          message: string;
          created_at: string;
          read_at: string | null;
        };
        Insert: {
          organization_id: string;
          name: string;
          email: string;
          message: string;
        };
        Update: Partial<Database["public"]["Tables"]["contact_messages"]["Row"]>;
      };
      tutor_profiles: {
        Row: {
          profile_id: string;
          bio: string | null;
          qualifications: string[];
          years_experience: number | null;
          subjects: string[];
          social_links: Record<string, string>;
          contact_email: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["tutor_profiles"]["Row"]> & {
          profile_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["tutor_profiles"]["Row"]>;
      };
    };
  };
}
