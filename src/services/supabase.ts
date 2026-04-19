import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';

/** Oppskrift — matcher public.recipes */
export type MealType = 'middag' | 'frokost' | 'snacks' | 'kveldsmat';

/** Måltidsspor i ukesplan — matcher public.week_plans.meal_slot */
export type MealSlot = 'frokost' | 'lunsj' | 'middag' | 'kveldsmat';

export type HouseholdRole = 'owner' | 'member';

export type Profile = {
  id: string;
  display_name: string;
  email: string | null;
  avatar_emoji: string | null;
  created_at: string;
};

export type Household = {
  id: string;
  name: string;
  invite_code: string;
  created_by: string;
  created_at: string;
};

export type HouseholdMember = {
  household_id: string;
  user_id: string;
  role: HouseholdRole;
  joined_at: string;
};

export type Recipe = {
  id: string;
  user_id: string;
  household_id: string | null;
  name: string;
  meal_type: MealType;
  emoji: string;
  prep_time_minutes: number;
  portions: number;
  description: string | null;
  ingredients: string[];
  steps: string[];
  is_public: boolean;
  created_at: string;
  updated_at: string;
};

export type WeekPlan = {
  id: string;
  household_id: string;
  date: string;
  meal_slot: MealSlot;
  recipe_id: string;
  created_by: string;
  created_at: string;
};

export type RecipeInsert = {
  user_id: string;
  household_id?: string | null;
  name: string;
  meal_type: MealType;
  emoji?: string;
  prep_time_minutes?: number;
  portions?: number;
  description?: string | null;
  ingredients?: string[];
  steps?: string[];
  is_public?: boolean;
};

export type RecipeUpdate = Partial<
  Omit<Recipe, 'id' | 'user_id' | 'created_at' | 'updated_at'>
> & { id: string };

export type ProfileUpdate = Partial<
  Pick<Profile, 'display_name' | 'email' | 'avatar_emoji'>
>;

type EmptyRel = [];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, 'created_at'> & { created_at?: string };
        Update: Partial<Omit<Profile, 'id'>>;
        Relationships: EmptyRel;
      };
      households: {
        Row: Household;
        Insert: Omit<Household, 'id' | 'created_at'> & { id?: string; created_at?: string };
        Update: Partial<Omit<Household, 'id'>>;
        Relationships: EmptyRel;
      };
      household_members: {
        Row: HouseholdMember;
        Insert: Omit<HouseholdMember, 'joined_at'> & { joined_at?: string };
        Update: Partial<Omit<HouseholdMember, 'household_id' | 'user_id'>>;
        Relationships: EmptyRel;
      };
      recipes: {
        Row: Recipe;
        Insert: Omit<Recipe, 'id' | 'created_at' | 'updated_at'> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Omit<Recipe, 'id'>>;
        Relationships: EmptyRel;
      };
      week_plans: {
        Row: WeekPlan;
        Insert: Omit<WeekPlan, 'id' | 'created_at'> & { id?: string; created_at?: string };
        Update: Partial<Omit<WeekPlan, 'id'>>;
        Relationships: EmptyRel;
      };
    };
    Views: Record<string, never>;
    Functions: {
      create_household_with_owner: {
        Args: { p_name: string };
        Returns: string;
      };
      join_household_by_code: {
        Args: { p_invite_code: string };
        Returns: string;
      };
    };
  };
};

const secureStoreAdapter = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
};

function readSupabaseConfig(): { url: string; anonKey: string } {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  if (!url?.trim() || !anonKey?.trim()) {
    throw new Error(
      'Supabase er ikke konfigurert. Legg EXPO_PUBLIC_SUPABASE_URL og EXPO_PUBLIC_SUPABASE_ANON_KEY i .env (kopier fra .env.example).'
    );
  }
  return { url: url.trim(), anonKey: anonKey.trim() };
}

const supabaseConfig = readSupabaseConfig();

/**
 * Singleton-klient med persistert økt i expo-secure-store.
 * Krever miljøvariabler — se readSupabaseConfig().
 */
export const supabase: SupabaseClient<Database> = createClient<Database>(
  supabaseConfig.url,
  supabaseConfig.anonKey,
  {
    auth: {
      storage: secureStoreAdapter,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);
