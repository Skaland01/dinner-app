import type { Session, User } from '@supabase/supabase-js';
import { create } from 'zustand';
import type {
  Household,
  MealSlot,
  MealType,
  Recipe,
  WeekPlan,
} from '@/services/supabase';
import type { HouseholdMemberWithProfile } from '@/services/householdService';
import { supabase } from '@/services/supabase';

// -----------------------------------------------------------------------------
// Week plan key: YYYY-MM-DD__<mealSlot>
// -----------------------------------------------------------------------------

export function weekPlanKey(date: string, mealSlot: MealSlot): string {
  return `${date}__${mealSlot}`;
}

export function parseWeekPlanKey(key: string): { date: string; mealSlot: MealSlot } | null {
  const sep = '__';
  const i = key.indexOf(sep);
  if (i <= 0) {
    return null;
  }
  const date = key.slice(0, i);
  const slot = key.slice(i + sep.length);
  if (slot === 'frokost' || slot === 'lunsj' || slot === 'middag' || slot === 'kveldsmat') {
    return { date, mealSlot: slot };
  }
  return null;
}

// -----------------------------------------------------------------------------
// useAuthStore
// -----------------------------------------------------------------------------

type AuthState = {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  setSession: (session: Session | null) => void;
  setUser: (user: User | null) => void;
  setLoading: (isLoading: boolean) => void;
  reset: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  user: null,
  isLoading: true,
  setSession: (session) => set({ session }),
  setUser: (user) => set({ user }),
  setLoading: (isLoading) => set({ isLoading }),
  reset: () => set({ session: null, user: null, isLoading: false }),
}));

/** Les økt fra Secure Store og oppdater store (kjør ved app-start før navigasjon). */
export async function hydrateAuthSession(): Promise<void> {
  useAuthStore.getState().setLoading(true);
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    useAuthStore.getState().setSession(session);
    useAuthStore.getState().setUser(session?.user ?? null);
  } finally {
    useAuthStore.getState().setLoading(false);
  }
}

/** Abonner på auth-endringer (innlogging, utlogging, token-refresh). Returner avslutt-funksjon. */
export function subscribeAuthSession(): () => void {
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    useAuthStore.getState().setSession(session);
    useAuthStore.getState().setUser(session?.user ?? null);
  });
  return () => {
    subscription.unsubscribe();
  };
}

// -----------------------------------------------------------------------------
// useRecipeStore
// -----------------------------------------------------------------------------

export type RecipeSortKey = 'name' | 'updated_at' | 'prep_time_minutes';

export type RecipeFilters = {
  search: string;
  mealType: MealType | null;
  sortBy: RecipeSortKey;
};

const defaultRecipeFilters: RecipeFilters = {
  search: '',
  mealType: null,
  sortBy: 'updated_at',
};

type RecipeState = {
  recipes: Recipe[];
  filters: RecipeFilters;
  setRecipes: (recipes: Recipe[]) => void;
  setFilters: (patch: Partial<RecipeFilters>) => void;
  resetFilters: () => void;
  filteredRecipes: () => Recipe[];
  reset: () => void;
};

export const useRecipeStore = create<RecipeState>((set, get) => ({
  recipes: [],
  filters: { ...defaultRecipeFilters },
  setRecipes: (recipes) => set({ recipes }),
  setFilters: (patch) =>
    set((s) => ({
      filters: { ...s.filters, ...patch },
    })),
  resetFilters: () => set({ filters: { ...defaultRecipeFilters } }),
  filteredRecipes: () => {
    const { recipes, filters } = get();
    let list = [...recipes];
    const q = filters.search.trim().toLowerCase();
    if (q.length > 0) {
      list = list.filter((r) => r.name.toLowerCase().includes(q));
    }
    if (filters.mealType) {
      list = list.filter((r) => r.meal_type === filters.mealType);
    }
    const { sortBy } = filters;
    list.sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name, 'nb');
      }
      if (sortBy === 'prep_time_minutes') {
        return a.prep_time_minutes - b.prep_time_minutes;
      }
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    });
    return list;
  },
  reset: () =>
    set({
      recipes: [],
      filters: { ...defaultRecipeFilters },
    }),
}));

// -----------------------------------------------------------------------------
// useWeekPlanStore
// -----------------------------------------------------------------------------

type WeekPlanState = {
  /** recipeId per `weekPlanKey(date, slot)` */
  plan: Record<string, string>;
  weekOffset: number;
  setWeekOffset: (weekOffset: number) => void;
  setPlan: (plan: Record<string, string>) => void;
  hydrateFromWeekPlans: (rows: WeekPlan[]) => void;
  setSlotRecipe: (date: string, mealSlot: MealSlot, recipeId: string) => void;
  clearSlot: (date: string, mealSlot: MealSlot) => void;
  reset: () => void;
};

export const useWeekPlanStore = create<WeekPlanState>((set, get) => ({
  plan: {},
  weekOffset: 0,
  setWeekOffset: (weekOffset) => set({ weekOffset }),
  setPlan: (plan) => set({ plan }),
  hydrateFromWeekPlans: (rows) => {
    const plan: Record<string, string> = {};
    for (const row of rows) {
      plan[weekPlanKey(row.date, row.meal_slot)] = row.recipe_id;
    }
    set({ plan });
  },
  setSlotRecipe: (date, mealSlot, recipeId) => {
    const key = weekPlanKey(date, mealSlot);
    set((s) => ({
      plan: { ...s.plan, [key]: recipeId },
    }));
  },
  clearSlot: (date, mealSlot) => {
    const key = weekPlanKey(date, mealSlot);
    set((s) => {
      const next = { ...s.plan };
      delete next[key];
      return { plan: next };
    });
  },
  reset: () => set({ plan: {}, weekOffset: 0 }),
}));

// -----------------------------------------------------------------------------
// useHouseholdStore
// -----------------------------------------------------------------------------

type HouseholdState = {
  household: Household | null;
  members: HouseholdMemberWithProfile[];
  setHousehold: (household: Household | null) => void;
  setMembers: (members: HouseholdMemberWithProfile[]) => void;
  reset: () => void;
};

export const useHouseholdStore = create<HouseholdState>((set) => ({
  household: null,
  members: [],
  setHousehold: (household) => set({ household }),
  setMembers: (members) => set({ members }),
  reset: () => set({ household: null, members: [] }),
}));

/** Tømmer domenedata (oppskrifter, ukeplan, husstand). Auth-session styres av Supabase — ikke kall `useAuthStore.reset()` herfra. */
export function resetDomainStores(): void {
  useRecipeStore.getState().reset();
  useWeekPlanStore.getState().reset();
  useHouseholdStore.getState().reset();
}
