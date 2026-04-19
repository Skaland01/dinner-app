import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Button } from '@/components';
import { deleteRecipe, fetchRecipeById } from '@/services/recipeService';
import type { Recipe } from '@/services/supabase';
import { useRecipeStore } from '@/store';
import {
  BorderRadius,
  Colors,
  FontFamily,
  FontSize,
  Layout,
  LineHeight,
  MealTypeColors,
  Spacing,
} from '@/theme';

export default function RecipeDetailScreen() {
  const router = useRouter();
  const { id: rawId } = useLocalSearchParams<{ id: string }>();
  const id = typeof rawId === 'string' ? rawId : rawId?.[0];

  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const setRecipes = useRecipeStore((s) => s.setRecipes);

  const load = useCallback(async () => {
    if (!id) {
      return;
    }
    setLoading(true);
    try {
      const r = await fetchRecipeById(id);
      setRecipe(r);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleDelete = () => {
    if (!recipe) {
      return;
    }
    Alert.alert('Slette oppskrift?', 'Dette kan ikke angres.', [
      { text: 'Avbryt', style: 'cancel' },
      {
        text: 'Slett',
        style: 'destructive',
        onPress: async () => {
          await deleteRecipe(recipe.id);
          setRecipes(useRecipeStore.getState().recipes.filter((x) => x.id !== recipe.id));
          router.back();
        },
      },
    ]);
  };

  const handleShare = async () => {
    if (!recipe) {
      return;
    }
    try {
      await Share.share({
        message: `${recipe.name}\n\n${recipe.ingredients.map((i) => `• ${i}`).join('\n')}`,
        title: recipe.name,
      });
    } catch {
      /* bruker avbrøt */
    }
  };

  if (loading || !recipe) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>{loading ? 'Laster …' : 'Fant ikke oppskrift.'}</Text>
      </View>
    );
  }

  const meal = MealTypeColors[recipe.meal_type];

  return (
    <View style={styles.flex}>
      <View style={styles.nav}>
        <Pressable accessibilityRole="button" accessibilityLabel="Tilbake" onPress={() => router.back()} style={styles.navHit}>
          <Text style={styles.navIcon}>←</Text>
        </Pressable>
        <View style={styles.navRight}>
          <Pressable accessibilityRole="button" accessibilityLabel="Del" onPress={handleShare} style={styles.navHit}>
            <Text style={styles.navIcon}>🔗</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Slett" onPress={handleDelete} style={styles.navHit}>
            <Text style={styles.navIcon}>🗑</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.heroEmoji}>{recipe.emoji}</Text>
        <Text style={styles.heroTitle}>{recipe.name}</Text>
        {recipe.description ? (
          <Text style={styles.heroDesc}>{recipe.description}</Text>
        ) : null}

        <View style={styles.badgeRow}>
          <View style={[styles.badge, { backgroundColor: meal.bg }]}>
            <Text style={[styles.badgeText, { color: meal.text }]}>{recipe.meal_type}</Text>
          </View>
          <Text style={styles.metaSmall}>
            {recipe.prep_time_minutes} min · {recipe.portions} porsj.
          </Text>
        </View>

        <View style={styles.actionRow}>
          <View style={styles.actionHalf}>
            <Button title="Legg i ukeplan" onPress={() => router.push('/week-plan')} />
          </View>
          <View style={styles.actionHalf}>
            <Button title="Del" onPress={handleShare} variant="secondary" />
          </View>
        </View>

        <View style={styles.ctaCard}>
          <Text style={styles.ctaText}>Planlegg måltidet i ukesplanen</Text>
          <Button title="Legg til i ukesplan" onPress={() => router.push('/week-plan')} />
        </View>

        <Text style={styles.sectionTitle}>Ingredienser</Text>
        {recipe.ingredients.map((line, i) => (
          <View key={`ing-${i}`} style={styles.ingRow}>
            <View style={styles.dot} />
            <Text style={styles.ingText}>{line}</Text>
          </View>
        ))}

        <Text style={styles.sectionTitle}>Fremgangsmåte</Text>
        {recipe.steps.map((step, i) => (
          <View key={`st-${i}`} style={styles.stepRow}>
            <View style={styles.stepNum}>
              <Text style={styles.stepNumText}>{i + 1}</Text>
            </View>
            <Text style={styles.stepBody}>{step}</Text>
          </View>
        ))}

        <View style={styles.editBtn}>
          <Button
            title="Rediger oppskrift"
            variant="secondary"
            onPress={() =>
              router.push({ pathname: '/add-recipe', params: { id: recipe.id } })
            }
          />
        </View>
      </ScrollView>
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  muted: {
    fontFamily: FontFamily.interRegular,
    fontSize: FontSize.base,
    color: Colors.textMid,
  },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: Layout.navBarHeight,
    paddingHorizontal: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderDark,
    backgroundColor: Colors.white,
  },
  navRight: {
    flexDirection: 'row',
  },
  navHit: {
    minWidth: Layout.minTouchTarget,
    minHeight: Layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navIcon: {
    fontSize: FontSize.xl,
  },
  scroll: {
    padding: Spacing.pagePadding,
    paddingBottom: Spacing.xxl,
  },
  heroEmoji: {
    fontSize: 72,
    textAlign: 'center',
  },
  heroTitle: {
    marginTop: Spacing.md,
    fontFamily: FontFamily.loraBold,
    fontSize: FontSize.xxl,
    lineHeight: LineHeight.xxl,
    color: Colors.textDarkest,
    textAlign: 'center',
  },
  heroDesc: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.loraItalic,
    fontSize: FontSize.base,
    lineHeight: LineHeight.base,
    color: Colors.textMid,
    textAlign: 'center',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    marginTop: Spacing.lg,
    flexWrap: 'wrap',
  },
  badge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.round,
  },
  badgeText: {
    fontFamily: FontFamily.interSemiBold,
    fontSize: FontSize.sm,
    textTransform: 'capitalize',
  },
  metaSmall: {
    fontFamily: FontFamily.interRegular,
    fontSize: FontSize.xs,
    color: Colors.textMid,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  actionHalf: {
    flex: 1,
  },
  ctaCard: {
    marginTop: Spacing.lg,
    padding: Spacing.lg,
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.md,
    gap: Spacing.md,
  },
  ctaText: {
    fontFamily: FontFamily.interMedium,
    fontSize: FontSize.sm,
    color: Colors.textDarkest,
    textAlign: 'center',
  },
  sectionTitle: {
    marginTop: Spacing.xl,
    fontFamily: FontFamily.interBold,
    fontSize: FontSize.lg,
    color: Colors.textDarkest,
  },
  ingRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: Spacing.sm,
    gap: Spacing.sm,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginTop: 7,
    backgroundColor: Colors.matplanAccent,
  },
  ingText: {
    flex: 1,
    fontFamily: FontFamily.interRegular,
    fontSize: FontSize.base,
    lineHeight: LineHeight.base,
    color: Colors.textDarkest,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: Spacing.md,
    gap: Spacing.md,
  },
  stepNum: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: {
    fontFamily: FontFamily.interBold,
    fontSize: FontSize.sm,
    color: Colors.white,
  },
  stepBody: {
    flex: 1,
    fontFamily: FontFamily.interRegular,
    fontSize: FontSize.base,
    lineHeight: LineHeight.base,
    color: Colors.textDarkest,
  },
  editBtn: {
    marginTop: Spacing.xl,
  },
});
