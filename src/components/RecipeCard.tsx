import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Recipe } from '@/services/supabase';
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

type RecipeCardProps = {
  recipe: Recipe;
  onPress: () => void;
};

export function RecipeCard({ recipe, onPress }: RecipeCardProps) {
  const mealColors = MealTypeColors[recipe.meal_type];

  const meta = `${recipe.prep_time_minutes} min · ${recipe.portions} porsj.`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${recipe.name}, ${meta}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.thumb}>
        <Text style={styles.emoji} accessibilityElementsHidden>
          {recipe.emoji}
        </Text>
      </View>
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {recipe.name}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {meta}
        </Text>
        <View style={[styles.tag, { backgroundColor: mealColors.bg }]}>
          <Text style={[styles.tagText, { color: mealColors.text }]} numberOfLines={1}>
            {recipe.meal_type}
          </Text>
        </View>
      </View>
      <Text style={styles.chevron} accessibilityElementsHidden>
        ›
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.borderDark,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.white,
    minHeight: Layout.minTouchTarget,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
  },
  pressed: {
    opacity: 0.92,
  },
  thumb: {
    width: Layout.recipeThumbnailWidth,
    height: Layout.recipeThumbnailWidth,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 34,
  },
  body: {
    flex: 1,
    marginLeft: Spacing.md,
    minWidth: 0,
  },
  title: {
    fontFamily: FontFamily.interBold,
    fontSize: FontSize.base,
    lineHeight: LineHeight.base,
    color: Colors.textDarkest,
  },
  meta: {
    marginTop: 2,
    fontFamily: FontFamily.interRegular,
    fontSize: FontSize.xs,
    lineHeight: LineHeight.xs,
    color: Colors.textMid,
  },
  tag: {
    alignSelf: 'flex-start',
    marginTop: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.round,
  },
  tagText: {
    fontFamily: FontFamily.interSemiBold,
    fontSize: FontSize.xs,
    textTransform: 'capitalize',
  },
  chevron: {
    fontSize: FontSize.xl,
    color: Colors.borderMid,
    marginLeft: Spacing.xs,
  },
});
