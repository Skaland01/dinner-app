import { useCallback, useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { format, getISOWeek, isSameDay } from 'date-fns';
import { nb } from 'date-fns/locale';
import { Button } from '@/components';
import type { MealSlot } from '@/services/supabase';
import { formatISODate, getWeekRange } from '@/services/weekPlanService';
import { useWeekPlan } from '@/hooks/useWeekPlan';
import { DayCard, type MealSlotConfig } from '@/screens/week-plan/DayCard';
import { RecipePickerModal } from '@/screens/week-plan/RecipePickerModal';
import { useHouseholdStore, useRecipeStore, weekPlanKey } from '@/store';
import {
  BorderRadius,
  Colors,
  FontFamily,
  FontSize,
  Layout,
  LineHeight,
  Spacing,
} from '@/theme';

const SLOTS: MealSlotConfig[] = [
  { slot: 'frokost', label: 'Frokost', emoji: '☀️' },
  { slot: 'lunsj', label: 'Lunsj', emoji: '🥙' },
  { slot: 'middag', label: 'Middag', emoji: '🍽' },
  { slot: 'kveldsmat', label: 'Kveldsmat', emoji: '🌙' },
];

export default function WeekPlanScreen() {
  const household = useHouseholdStore((s) => s.household);
  const recipes = useRecipeStore((s) => s.recipes);

  const {
    weekOffset,
    setWeekOffset,
    plan,
    loading,
    assignMeal,
    removeMeal,
    refresh,
  } = useWeekPlan({ autoLoad: true });

  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [picker, setPicker] = useState<{ dateISO: string; slot: MealSlot } | null>(null);

  const { dates, start } = useMemo(() => getWeekRange(weekOffset), [weekOffset]);
  const weekNum = getISOWeek(start);
  const year = format(start, 'yyyy');

  const today = new Date();

  const plannedCount = useMemo(() => {
    const keys = new Set<string>();
    for (const d of dates) {
      const iso = formatISODate(d);
      for (const s of SLOTS) {
        const k = weekPlanKey(iso, s.slot);
        if (plan[k]) {
          keys.add(k);
        }
      }
    }
    return keys.size;
  }, [dates, plan]);

  const resolveName = useCallback(
    (date: Date, slot: MealSlot) => {
      const iso = formatISODate(date);
      const id = plan[weekPlanKey(iso, slot)];
      if (!id) {
        return null;
      }
      return recipes.find((r) => r.id === id)?.name ?? 'Oppskrift';
    },
    [plan, recipes]
  );

  const openPicker = (date: Date, slot: MealSlot) => {
    setPicker({ dateISO: formatISODate(date), slot });
  };

  const onPickRecipe = async (recipeId: string) => {
    if (!picker) {
      return;
    }
    try {
      await assignMeal(picker.dateISO, picker.slot, recipeId);
      setPicker(null);
    } catch {
      /* feil vises i useWeekPlan */
    }
  };

  const onClearPicker = async () => {
    if (!picker) {
      return;
    }
    try {
      await removeMeal(picker.dateISO, picker.slot);
      setPicker(null);
    } catch {
      /* feil i hook */
    }
  };

  const shareWeek = async () => {
    const lines: string[] = [`Uke ${weekNum} (${year})`];
    for (const d of dates) {
      const iso = formatISODate(d);
      lines.push(format(d, 'EEEE d. MMM', { locale: nb }));
      for (const s of SLOTS) {
        const n = resolveName(d, s.slot);
        if (n) {
          lines.push(`  ${s.label}: ${n}`);
        }
      }
    }
    try {
      await Share.share({ message: lines.join('\n') });
    } catch {
      /* avbrutt */
    }
  };

  if (!household) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Opprett eller bli med i en husstand for å bruke ukesplan.</Text>
      </View>
    );
  }

  return (
    <View style={styles.flex}>
      <View style={styles.topBar}>
        <Text style={styles.screenTitle} accessibilityRole="header">
          Ukeplan
        </Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Del ukeplan" onPress={shareWeek} style={styles.pillBtn}>
          <Text style={styles.pillBtnText}>Del</Text>
        </Pressable>
      </View>

      <View style={styles.weekNav}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Forrige uke"
          onPress={() => setWeekOffset(weekOffset - 1)}
          style={styles.navHit}
        >
          <Text style={styles.navArrow}>←</Text>
        </Pressable>
        <Text style={styles.weekNavText}>
          Uke {weekNum} · {year}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Neste uke"
          onPress={() => setWeekOffset(weekOffset + 1)}
          style={styles.navHit}
        >
          <Text style={styles.navArrow}>→</Text>
        </Pressable>
      </View>

      <View style={styles.progressPill}>
        <Text style={styles.progressText}>
          {plannedCount} av 28 måltider planlagt
        </Text>
      </View>

      {weekOffset !== 0 ? (
        <View style={styles.todayRow}>
          <Button title="Gå til i dag" variant="secondary" onPress={() => setWeekOffset(0)} />
        </View>
      ) : null}

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
      >
        {dates.map((date) => {
          const iso = formatISODate(date);
          const isToday = isSameDay(date, today);
          return (
            <DayCard
              key={iso}
              date={date}
              isToday={isToday}
              expanded={expanded[iso] ?? false}
              onToggle={() =>
                setExpanded((prev) => ({
                  ...prev,
                  [iso]: !(prev[iso] ?? false),
                }))
              }
              slots={SLOTS}
              resolveRecipeName={(slot) => resolveName(date, slot)}
              onSlotPress={(slot) => openPicker(date, slot)}
            />
          );
        })}
      </ScrollView>

      <RecipePickerModal
        visible={picker !== null}
        mealSlot={picker?.slot ?? 'middag'}
        recipes={recipes}
        onClose={() => setPicker(null)}
        onSelect={onPickRecipe}
        onClear={onClearPicker}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  center: {
    flex: 1,
    padding: Spacing.pagePadding,
    justifyContent: 'center',
  },
  muted: {
    fontFamily: FontFamily.interRegular,
    fontSize: FontSize.base,
    color: Colors.textMid,
    textAlign: 'center',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.pagePadding,
    paddingTop: Spacing.md,
  },
  screenTitle: {
    fontFamily: FontFamily.interExtraBold,
    fontSize: FontSize.xxl,
    color: Colors.textDarkest,
  },
  pillBtn: {
    borderWidth: 1,
    borderColor: Colors.borderDark,
    borderRadius: BorderRadius.pill,
    paddingHorizontal: Spacing.md,
    minHeight: Layout.minTouchTarget,
    justifyContent: 'center',
  },
  pillBtnText: {
    fontFamily: FontFamily.interSemiBold,
    fontSize: FontSize.sm,
    color: Colors.textDarkest,
  },
  weekNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: Spacing.pagePadding,
    marginTop: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.surface2,
    borderRadius: BorderRadius.md,
  },
  navHit: {
    minWidth: Layout.minTouchTarget,
    minHeight: Layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navArrow: {
    fontSize: FontSize.xl,
    color: Colors.primary,
  },
  weekNavText: {
    fontFamily: FontFamily.interSemiBold,
    fontSize: FontSize.base,
    color: Colors.textDarkest,
  },
  progressPill: {
    alignSelf: 'center',
    marginTop: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.pill,
  },
  progressText: {
    fontFamily: FontFamily.interSemiBold,
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
  todayRow: {
    paddingHorizontal: Spacing.pagePadding,
    marginTop: Spacing.md,
  },
  scroll: {
    padding: Spacing.pagePadding,
    paddingBottom: Spacing.xxl,
  },
});
