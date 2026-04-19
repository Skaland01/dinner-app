import { useCallback, useEffect, useState } from 'react';
import type { MealSlot } from '@/services/supabase';
import {
  assignMeal as assignMealApi,
  fetchWeekPlan,
  removeMeal as removeMealApi,
} from '@/services/weekPlanService';
import { useAuthStore, useHouseholdStore, useWeekPlanStore, weekPlanKey } from '@/store';

type UseWeekPlanOptions = {
  autoLoad?: boolean;
};

export function useWeekPlan(options: UseWeekPlanOptions = {}) {
  const { autoLoad = true } = options;

  const user = useAuthStore((s) => s.user);
  const household = useHouseholdStore((s) => s.household);

  const weekOffset = useWeekPlanStore((s) => s.weekOffset);
  const setWeekOffset = useWeekPlanStore((s) => s.setWeekOffset);
  const hydrateFromWeekPlans = useWeekPlanStore((s) => s.hydrateFromWeekPlans);
  const setSlotRecipe = useWeekPlanStore((s) => s.setSlotRecipe);
  const clearSlot = useWeekPlanStore((s) => s.clearSlot);
  const plan = useWeekPlanStore((s) => s.plan);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const hid = household?.id;
    if (!hid) {
      hydrateFromWeekPlans([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const rows = await fetchWeekPlan(hid, weekOffset);
      hydrateFromWeekPlans(rows);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Kunne ikke hente ukesplan.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [household?.id, weekOffset, hydrateFromWeekPlans]);

  useEffect(() => {
    if (!autoLoad) {
      return;
    }
    void refresh();
  }, [autoLoad, refresh]);

  const assignMeal = useCallback(
    async (date: string, mealSlot: MealSlot, recipeId: string) => {
      const hid = household?.id;
      const uid = user?.id;
      if (!hid || !uid) {
        throw new Error('Du må være innlogget og i en husstand.');
      }

      const key = weekPlanKey(date, mealSlot);
      const previousRecipeId = useWeekPlanStore.getState().plan[key] ?? null;

      setSlotRecipe(date, mealSlot, recipeId);
      setError(null);

      try {
        await assignMealApi({
          householdId: hid,
          date,
          mealSlot,
          recipeId,
          userId: uid,
        });
      } catch (e) {
        if (previousRecipeId) {
          setSlotRecipe(date, mealSlot, previousRecipeId);
        } else {
          clearSlot(date, mealSlot);
        }
        const message = e instanceof Error ? e.message : 'Kunne ikke lagre måltid.';
        setError(message);
        throw e;
      }
    },
    [household?.id, user?.id, setSlotRecipe, clearSlot]
  );

  const removeMeal = useCallback(
    async (date: string, mealSlot: MealSlot) => {
      const hid = household?.id;
      if (!hid) {
        throw new Error('Ingen husstand valgt.');
      }

      const key = weekPlanKey(date, mealSlot);
      const previousRecipeId = useWeekPlanStore.getState().plan[key] ?? null;

      clearSlot(date, mealSlot);
      setError(null);

      try {
        await removeMealApi(hid, date, mealSlot);
      } catch (e) {
        if (previousRecipeId) {
          setSlotRecipe(date, mealSlot, previousRecipeId);
        }
        const message = e instanceof Error ? e.message : 'Kunne ikke fjerne måltid.';
        setError(message);
        throw e;
      }
    },
    [household?.id, clearSlot, setSlotRecipe]
  );

  const clearError = useCallback(() => setError(null), []);

  return {
    weekOffset,
    setWeekOffset,
    plan,
    loading,
    error,
    refresh,
    assignMeal,
    removeMeal,
    clearError,
  };
}
