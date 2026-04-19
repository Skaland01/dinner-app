import type { PostgrestError } from '@supabase/supabase-js';
import type { MealType, Recipe, RecipeInsert, RecipeUpdate } from '@/services/supabase';
import { supabase } from '@/services/supabase';

function mapError(error: PostgrestError): string {
  if (error.code === 'PGRST116') {
    return 'Fant ikke oppskriften.';
  }
  if (error.message.toLowerCase().includes('network')) {
    return 'Nettverksfeil. Prøv igjen.';
  }
  return 'Kunne ikke lagre oppskrifter. Prøv igjen.';
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is string => typeof item === 'string');
}

export function normalizeRecipe(row: Recipe): Recipe {
  return {
    ...row,
    ingredients: asStringArray(row.ingredients as unknown),
    steps: asStringArray(row.steps as unknown),
  };
}

export async function fetchRecipeById(id: string): Promise<Recipe | null> {
  const { data, error } = await supabase.from('recipes').select('*').eq('id', id).maybeSingle();
  if (error) {
    throw new Error(mapError(error));
  }
  if (!data) {
    return null;
  }
  return normalizeRecipe(data as Recipe);
}

export async function fetchMyRecipes(): Promise<Recipe[]> {
  const { data, error } = await supabase
    .from('recipes')
    .select('*')
    .order('updated_at', { ascending: false });
  if (error) {
    throw new Error(mapError(error));
  }
  return (data ?? []).map((row) => normalizeRecipe(row as Recipe));
}

function escapeIlikePattern(q: string): string {
  return q.replace(/\\/g, '\\\\').replace(/%/g, '\\%').replace(/_/g, '\\_');
}

export async function searchRecipes(query: string, mealType?: MealType | null): Promise<Recipe[]> {
  const q = query.trim();
  let builder = supabase.from('recipes').select('*').order('updated_at', { ascending: false });

  if (mealType) {
    builder = builder.eq('meal_type', mealType);
  }

  if (q.length > 0) {
    const pattern = `%${escapeIlikePattern(q)}%`;
    builder = builder.ilike('name', pattern);
  }

  const { data, error } = await builder;
  if (error) {
    throw new Error(mapError(error));
  }
  return (data ?? []).map((row) => normalizeRecipe(row as Recipe));
}

export async function createRecipe(payload: RecipeInsert): Promise<Recipe> {
  const { data, error } = await supabase
    .from('recipes')
    .insert({
      user_id: payload.user_id,
      household_id: payload.household_id ?? null,
      name: payload.name,
      meal_type: payload.meal_type,
      emoji: payload.emoji ?? '🍽',
      prep_time_minutes: payload.prep_time_minutes ?? 0,
      portions: payload.portions ?? 4,
      description: payload.description ?? null,
      ingredients: payload.ingredients ?? [],
      steps: payload.steps ?? [],
      is_public: payload.is_public ?? false,
    })
    .select()
    .single();
  if (error) {
    throw new Error(mapError(error));
  }
  if (!data) {
    throw new Error('Kunne ikke opprette oppskrift.');
  }
  return normalizeRecipe(data as Recipe);
}

export async function updateRecipe(payload: RecipeUpdate): Promise<Recipe> {
  const { id, ...rest } = payload;
  const { data, error } = await supabase.from('recipes').update(rest).eq('id', id).select().single();
  if (error) {
    throw new Error(mapError(error));
  }
  if (!data) {
    throw new Error('Kunne ikke oppdatere oppskrift.');
  }
  return normalizeRecipe(data as Recipe);
}

export async function deleteRecipe(id: string): Promise<void> {
  const { error } = await supabase.from('recipes').delete().eq('id', id);
  if (error) {
    throw new Error(mapError(error));
  }
}
