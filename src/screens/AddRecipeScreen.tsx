import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Button, Input } from '@/components';
import { createRecipe, fetchRecipeById, updateRecipe } from '@/services/recipeService';
import type { MealType } from '@/services/supabase';
import { useAuthStore, useHouseholdStore, useRecipeStore } from '@/store';
import {
  BorderRadius,
  Colors,
  FontFamily,
  FontSize,
  Layout,
  LineHeight,
  Spacing,
} from '@/theme';

const MEAL_TYPES: { type: MealType; emoji: string; label: string }[] = [
  { type: 'middag', emoji: '🍽', label: 'Middag' },
  { type: 'frokost', emoji: '☀️', label: 'Frokost' },
  { type: 'snacks', emoji: '🍎', label: 'Snacks' },
  { type: 'kveldsmat', emoji: '🌙', label: 'Kveldsmat' },
];

function linesToArray(text: string): string[] {
  return text
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function AddRecipeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const editId =
    typeof params.id === 'string' ? params.id : Array.isArray(params.id) ? params.id[0] : undefined;

  const user = useAuthStore((s) => s.user);
  const household = useHouseholdStore((s) => s.household);

  const [name, setName] = useState('');
  const [mealType, setMealType] = useState<MealType>('middag');
  const [prep, setPrep] = useState('30');
  const [portions, setPortions] = useState('4');
  const [description, setDescription] = useState('');
  const [ingredientsText, setIngredientsText] = useState('');
  const [stepsText, setStepsText] = useState('');
  const [loading, setLoading] = useState(false);
  const [initialSnapshot, setInitialSnapshot] = useState<string | null>(null);

  const snapshot = useMemo(
    () =>
      JSON.stringify({
        name,
        mealType,
        prep,
        portions,
        description,
        ingredientsText,
        stepsText,
      }),
    [name, mealType, prep, portions, description, ingredientsText, stepsText]
  );

  const isDirty = initialSnapshot !== null && snapshot !== initialSnapshot;

  useEffect(() => {
    if (!editId) {
      setInitialSnapshot(
        JSON.stringify({
          name: '',
          mealType: 'middag' as MealType,
          prep: '30',
          portions: '4',
          description: '',
          ingredientsText: '',
          stepsText: '',
        })
      );
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const r = await fetchRecipeById(editId);
        if (!r || cancelled) {
          return;
        }
        setName(r.name);
        setMealType(r.meal_type);
        setPrep(String(r.prep_time_minutes));
        setPortions(String(r.portions));
        setDescription(r.description ?? '');
        setIngredientsText(r.ingredients.join('\n'));
        setStepsText(r.steps.join('\n'));
        setInitialSnapshot(
          JSON.stringify({
            name: r.name,
            mealType: r.meal_type,
            prep: String(r.prep_time_minutes),
            portions: String(r.portions),
            description: r.description ?? '',
            ingredientsText: r.ingredients.join('\n'),
            stepsText: r.steps.join('\n'),
          })
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [editId]);

  const requestClose = useCallback(() => {
    if (isDirty) {
      Alert.alert('Forkaste endringer?', 'Du har ulagrede endringer.', [
        { text: 'Avbryt', style: 'cancel' },
        { text: 'Forkast', style: 'destructive', onPress: () => router.back() },
      ]);
    } else {
      router.back();
    }
  }, [isDirty, router]);

  const handleSave = async () => {
    if (!user?.id || !name.trim()) {
      return;
    }
    setLoading(true);
    try {
      const ingredients = linesToArray(ingredientsText);
      const steps = linesToArray(stepsText);
      const prepNum = Number.parseInt(prep, 10) || 0;
      const portNum = Number.parseInt(portions, 10) || 1;

      if (editId) {
        const updated = await updateRecipe({
          id: editId,
          name: name.trim(),
          meal_type: mealType,
          prep_time_minutes: prepNum,
          portions: portNum,
          description: description.trim() || null,
          ingredients,
          steps,
        });
        useRecipeStore.getState().setRecipes(
          useRecipeStore.getState().recipes.map((r) => (r.id === updated.id ? updated : r))
        );
      } else {
        const created = await createRecipe({
          user_id: user.id,
          household_id: household?.id ?? null,
          name: name.trim(),
          meal_type: mealType,
          prep_time_minutes: prepNum,
          portions: portNum,
          description: description.trim() || null,
          ingredients,
          steps,
        });
        const prev = useRecipeStore.getState().recipes;
        useRecipeStore.getState().setRecipes([created, ...prev.filter((r) => r.id !== created.id)]);
      }
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const canSave = name.trim().length > 0;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.navBar}>
        <Pressable accessibilityRole="button" onPress={requestClose} style={styles.navBtn}>
          <Text style={styles.navText}>Avbryt</Text>
        </Pressable>
        <Text style={styles.navTitle}>{editId ? 'Rediger' : 'Ny oppskrift'}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={handleSave}
          disabled={!canSave || loading}
          style={styles.navBtn}
        >
          <Text style={[styles.navText, (!canSave || loading) && styles.navDisabled]}>Lagre</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Input label="Navn" value={name} onChangeText={setName} />

        <Text style={styles.sectionLabel}>Måltidstype</Text>
        <View style={styles.grid}>
          {MEAL_TYPES.map((m) => {
            const sel = mealType === m.type;
            return (
              <Pressable
                key={m.type}
                accessibilityRole="button"
                accessibilityState={{ selected: sel }}
                onPress={() => setMealType(m.type)}
                style={[styles.gridItem, sel && styles.gridItemSel]}
              >
                <Text style={styles.gridEmoji}>{m.emoji}</Text>
                <Text style={[styles.gridLabel, sel && styles.gridLabelSel]}>{m.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.row}>
          <View style={styles.half}>
            <Input label="Tid (min)" value={prep} onChangeText={setPrep} keyboardType="number-pad" />
          </View>
          <View style={styles.half}>
            <Input label="Porsjoner" value={portions} onChangeText={setPortions} keyboardType="number-pad" />
          </View>
        </View>

        <Text style={styles.sectionLabel}>Beskrivelse (valgfritt)</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          multiline
          placeholder="Kort beskrivelse"
          placeholderTextColor={Colors.textLight}
          style={styles.area}
        />

        <Text style={styles.sectionLabel}>Ingredienser (én per linje)</Text>
        <TextInput
          value={ingredientsText}
          onChangeText={setIngredientsText}
          multiline
          placeholder="500 g pasta&#10;2 dl fløte"
          placeholderTextColor={Colors.textLight}
          style={styles.areaTall}
        />

        <Text style={styles.sectionLabel}>Fremgangsmåte (én handling per linje)</Text>
        <TextInput
          value={stepsText}
          onChangeText={setStepsText}
          multiline
          placeholder="Kok pasta&#10;Varm sausen"
          placeholderTextColor={Colors.textLight}
          style={styles.areaTall}
        />

        <View style={styles.bottomBtn}>
          <Button title="Lagre oppskrift" onPress={handleSave} disabled={!canSave} isLoading={loading} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: Layout.navBarHeight,
    paddingHorizontal: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderDark,
    backgroundColor: Colors.white,
  },
  navBtn: {
    minWidth: 72,
    minHeight: Layout.minTouchTarget,
    justifyContent: 'center',
  },
  navTitle: {
    fontFamily: FontFamily.interSemiBold,
    fontSize: FontSize.base,
    color: Colors.textDarkest,
  },
  navText: {
    fontFamily: FontFamily.interSemiBold,
    fontSize: FontSize.base,
    color: Colors.primary,
  },
  navDisabled: {
    color: Colors.textLight,
  },
  scroll: {
    padding: Spacing.pagePadding,
    paddingBottom: Spacing.xxl,
  },
  sectionLabel: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.interMedium,
    fontSize: FontSize.sm,
    color: Colors.textMid,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  gridItem: {
    width: '47%',
    borderWidth: 1,
    borderColor: Colors.borderDark,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
    backgroundColor: Colors.white,
  },
  gridItemSel: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },
  gridEmoji: {
    fontSize: 28,
  },
  gridLabel: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.interSemiBold,
    fontSize: FontSize.sm,
    color: Colors.textMid,
  },
  gridLabelSel: {
    color: Colors.primary,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  half: {
    flex: 1,
  },
  area: {
    marginTop: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.borderDark,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    minHeight: 80,
    fontFamily: FontFamily.interRegular,
    fontSize: FontSize.base,
    color: Colors.textDarkest,
    backgroundColor: Colors.white,
  },
  areaTall: {
    marginTop: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.borderDark,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    minHeight: 120,
    fontFamily: FontFamily.interRegular,
    fontSize: FontSize.base,
    color: Colors.textDarkest,
    backgroundColor: Colors.white,
  },
  bottomBtn: {
    marginTop: Spacing.xl,
  },
});
