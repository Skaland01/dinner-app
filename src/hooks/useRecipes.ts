import { useCallback, useEffect, useState } from 'react';
import type { RecipeInsert, RecipeUpdate } from '@/services/supabase';
import {
  createRecipe as createRecipeApi,
  deleteRecipe as deleteRecipeApi,
  fetchMyRecipes,
  updateRecipe as updateRecipeApi,
} from '@/services/recipeService';
import { useAuthStore, useRecipeStore } from '@/store';

type UseRecipesOptions = {
  /** Standard: true — henter oppskrifter ved mount */
  autoLoad?: boolean;
};

export function useRecipes(options: UseRecipesOptions = {}) {
  const { autoLoad = true } = options;

  const user = useAuthStore((s) => s.user);
  const setRecipes = useRecipeStore((s) => s.setRecipes);
  const filteredRecipes = useRecipeStore((s) => s.filteredRecipes);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (!user?.id) {
        setRecipes([]);
        return;
      }
      const list = await fetchMyRecipes();
      setRecipes(list);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Kunne ikke hente oppskrifter.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [setRecipes, user?.id]);

  useEffect(() => {
    if (!autoLoad) {
      return;
    }
    void refresh();
  }, [autoLoad, refresh]);

  const createRecipe = useCallback(
    async (payload: Omit<RecipeInsert, 'user_id'>) => {
      const uid = user?.id;
      if (!uid) {
        throw new Error('Du må være innlogget.');
      }
      setError(null);
      try {
        const created = await createRecipeApi({ ...payload, user_id: uid });
        const prev = useRecipeStore.getState().recipes;
        setRecipes([created, ...prev.filter((r) => r.id !== created.id)]);
        return created;
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Kunne ikke opprette oppskrift.';
        setError(message);
        throw e;
      }
    },
    [user?.id, setRecipes]
  );

  const updateRecipe = useCallback(
    async (payload: RecipeUpdate) => {
      setError(null);
      try {
        const updated = await updateRecipeApi(payload);
        setRecipes(
          useRecipeStore.getState().recipes.map((r) => (r.id === updated.id ? updated : r))
        );
        return updated;
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Kunne ikke oppdatere oppskrift.';
        setError(message);
        throw e;
      }
    },
    [setRecipes]
  );

  const removeRecipe = useCallback(
    async (id: string) => {
      setError(null);
      try {
        await deleteRecipeApi(id);
        setRecipes(useRecipeStore.getState().recipes.filter((r) => r.id !== id));
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Kunne ikke slette oppskrift.';
        setError(message);
        throw e;
      }
    },
    [setRecipes]
  );

  const clearError = useCallback(() => setError(null), []);

  return {
    recipes: filteredRecipes(),
    loading,
    error,
    refresh,
    createRecipe,
    updateRecipe,
    removeRecipe,
    clearError,
  };
}
