import {
  addWeeks,
  eachDayOfInterval,
  endOfWeek,
  format,
  startOfWeek,
} from 'date-fns';
import { nb } from 'date-fns/locale';
import type { PostgrestError } from '@supabase/supabase-js';
import type { MealSlot, WeekPlan } from '@/services/supabase';
import { supabase } from '@/services/supabase';

function mapError(error: PostgrestError): string {
  if (error.message.toLowerCase().includes('network')) {
    return 'Nettverksfeil. Prøv igjen.';
  }
  return 'Kunne ikke oppdatere ukesplanen. Prøv igjen.';
}

const ISO_DATE = 'yyyy-MM-dd';

/** Mandag–søndag (ISO uke), norsk locale for evt. visningsbruk. */
export function getWeekRange(weekOffset: number): {
  start: Date;
  end: Date;
  dates: Date[];
} {
  const base = addWeeks(new Date(), weekOffset);
  const start = startOfWeek(base, { weekStartsOn: 1, locale: nb });
  const end = endOfWeek(base, { weekStartsOn: 1, locale: nb });
  const dates = eachDayOfInterval({ start, end });
  return { start, end, dates };
}

export function formatISODate(d: Date): string {
  return format(d, ISO_DATE);
}

export function parseISODate(s: string): Date {
  const parts = s.split('-').map((p) => Number.parseInt(p, 10));
  const y = parts[0] ?? 1970;
  const m = parts[1] ?? 1;
  const day = parts[2] ?? 1;
  return new Date(y, m - 1, day);
}

export async function fetchWeekPlan(
  householdId: string,
  weekOffset: number
): Promise<WeekPlan[]> {
  const { start, end } = getWeekRange(weekOffset);
  const from = formatISODate(start);
  const to = formatISODate(end);

  const { data, error } = await supabase
    .from('week_plans')
    .select('*')
    .eq('household_id', householdId)
    .gte('date', from)
    .lte('date', to)
    .order('date', { ascending: true })
    .order('meal_slot', { ascending: true });

  if (error) {
    throw new Error(mapError(error));
  }
  return (data ?? []) as WeekPlan[];
}

export type AssignMealInput = {
  householdId: string;
  date: string;
  mealSlot: MealSlot;
  recipeId: string;
  userId: string;
};

export async function assignMeal(input: AssignMealInput): Promise<WeekPlan> {
  const { householdId, date, mealSlot, recipeId, userId } = input;
  const { data, error } = await supabase
    .from('week_plans')
    .upsert(
      {
        household_id: householdId,
        date,
        meal_slot: mealSlot,
        recipe_id: recipeId,
        created_by: userId,
      },
      { onConflict: 'household_id,date,meal_slot' }
    )
    .select()
    .single();

  if (error) {
    throw new Error(mapError(error));
  }
  if (!data) {
    throw new Error('Kunne ikke legge til måltid.');
  }
  return data as WeekPlan;
}

export async function removeMeal(
  householdId: string,
  date: string,
  mealSlot: MealSlot
): Promise<void> {
  const { error } = await supabase
    .from('week_plans')
    .delete()
    .eq('household_id', householdId)
    .eq('date', date)
    .eq('meal_slot', mealSlot);

  if (error) {
    throw new Error(mapError(error));
  }
}
