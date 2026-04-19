import { useCallback, useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { EmptyState, FilterPill, RecipeCard, SearchBar } from '@/components';
import { useRecipes } from '@/hooks/useRecipes';
import { useProfile } from '@/hooks/useProfile';
import type { MealType } from '@/services/supabase';
import { useRecipeStore } from '@/store';
import {
  Colors,
  FontFamily,
  FontSize,
  Layout,
  LineHeight,
  Shadows,
  Spacing,
} from '@/theme';

const FILTERS: { label: string; mealType: MealType | null }[] = [
  { label: 'Alle', mealType: null },
  { label: '🍽 Middag', mealType: 'middag' },
  { label: '☀️ Frokost', mealType: 'frokost' },
  { label: '🍎 Snacks', mealType: 'snacks' },
  { label: '🌙 Kveldsmat', mealType: 'kveldsmat' },
];

export default function RecipesScreen() {
  const router = useRouter();
  const { profile } = useProfile();
  const { recipes, loading, refresh } = useRecipes();
  const totalInStore = useRecipeStore((s) => s.recipes.length);
  const search = useRecipeStore((s) => s.filters.search);
  const mealType = useRecipeStore((s) => s.filters.mealType);
  const setFilters = useRecipeStore((s) => s.setFilters);

  const firstName = useMemo(() => {
    const n = profile?.display_name?.trim();
    if (!n) {
      return 'venn';
    }
    return n.split(/\s+/)[0] ?? 'venn';
  }, [profile?.display_name]);

  const initials = useMemo(() => {
    const n = profile?.display_name?.trim();
    if (!n) {
      return '?';
    }
    const parts = n.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0]![0]! + parts[1]![0]!).toUpperCase();
    }
    return n.slice(0, 2).toUpperCase();
  }, [profile?.display_name]);

  const onFab = useCallback(() => {
    router.push('/add-recipe');
  }, [router]);

  const emptyKind = useMemo(() => {
    if (loading) {
      return null;
    }
    if (totalInStore === 0) {
      return 'none';
    }
    if (recipes.length === 0) {
      return 'filter';
    }
    return null;
  }, [loading, totalInStore, recipes.length]);

  const header = (
    <View style={styles.headerBlock}>
      <View style={styles.topRow}>
        <View style={styles.greetingBlock}>
          <Text style={styles.greeting}>God dag, {firstName}</Text>
          <Text style={styles.logoLine}>
            <Text style={styles.logoMat}>Mat</Text>
            <Text style={styles.logoPlan}>Plan</Text>
          </Text>
        </View>
        <View style={styles.avatar} accessibilityLabel={`Profil ${initials}`}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
      </View>
      <SearchBar
        value={search}
        onChangeText={(t) => setFilters({ search: t })}
        placeholder="Søk i oppskrifter"
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.pillRow}
      >
        {FILTERS.map((item) => (
          <FilterPill
            key={item.label}
            label={item.label}
            isActive={mealType === item.mealType}
            onPress={() => setFilters({ mealType: item.mealType })}
          />
        ))}
      </ScrollView>
      <Text style={styles.count} accessibilityLiveRegion="polite">
        {loading ? '…' : `${recipes.length} resultat${recipes.length === 1 ? '' : 'er'}`}
      </Text>
    </View>
  );

  if (emptyKind === 'none') {
    return (
      <View style={styles.flex}>
        {header}
        <EmptyState
          icon="🥘"
          title="Ingen oppskrifter ennå"
          message="Legg til din første oppskrift for å komme i gang."
          actionLabel="Legg til oppskrift"
          onAction={onFab}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Legg til oppskrift"
          onPress={onFab}
          style={[styles.fab, Shadows.fab]}
        >
          <Text style={styles.fabText}>+</Text>
        </Pressable>
      </View>
    );
  }

  if (emptyKind === 'filter') {
    return (
      <View style={styles.flex}>
        {header}
        <EmptyState
          icon="🔍"
          title="Ingen treff"
          message="Prøv et annet søk eller filter."
          actionLabel="Vis alle"
          onAction={() => setFilters({ search: '', mealType: null })}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Legg til oppskrift"
          onPress={onFab}
          style={[styles.fab, Shadows.fab]}
        >
          <Text style={styles.fabText}>+</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.flex}>
      <FlashList
        data={recipes}
        keyExtractor={(item) => item.id}
        estimatedItemSize={100}
        ListHeaderComponent={header}
        contentContainerStyle={styles.listPad}
        refreshing={loading}
        onRefresh={refresh}
        renderItem={({ item }) => (
          <View style={styles.cardWrap}>
            <RecipeCard recipe={item} onPress={() => router.push(`/recipe/${item.id}`)} />
          </View>
        )}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Legg til oppskrift"
        onPress={onFab}
        style={[styles.fab, Shadows.fab]}
      >
        <Text style={styles.fabText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  headerBlock: {
    paddingHorizontal: Spacing.pagePadding,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
    backgroundColor: Colors.bg,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  greetingBlock: {
    flex: 1,
  },
  greeting: {
    fontFamily: FontFamily.interRegular,
    fontSize: FontSize.base,
    color: Colors.textMid,
  },
  logoLine: {
    marginTop: 2,
  },
  logoMat: {
    fontFamily: FontFamily.interExtraBold,
    fontSize: FontSize.xxl,
    color: Colors.textDarkest,
  },
  logoPlan: {
    fontFamily: FontFamily.interExtraBold,
    fontSize: FontSize.xxl,
    color: Colors.primary,
  },
  avatar: {
    width: Layout.avatarSm,
    height: Layout.avatarSm,
    borderRadius: Layout.avatarSm / 2,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: FontFamily.interSemiBold,
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
  pillRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
  },
  count: {
    fontFamily: FontFamily.interRegular,
    fontSize: FontSize.sm,
    color: Colors.textLight,
    marginBottom: Spacing.sm,
  },
  listPad: {
    paddingBottom: 96,
  },
  cardWrap: {
    paddingHorizontal: Spacing.pagePadding,
    marginBottom: Spacing.sm,
  },
  fab: {
    position: 'absolute',
    right: Spacing.pagePadding,
    bottom: Spacing.xl,
    width: Layout.fabSize,
    height: Layout.fabSize,
    borderRadius: Layout.fabSize / 2,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabText: {
    color: Colors.white,
    fontSize: FontSize.xxl,
    fontFamily: FontFamily.interBold,
    marginTop: -2,
  },
});
