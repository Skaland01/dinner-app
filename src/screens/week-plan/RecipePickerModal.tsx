import { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { RecipeCard, SearchBar } from '@/components';
import type { MealSlot, Recipe } from '@/services/supabase';
import { BorderRadius, Colors, FontFamily, FontSize, Layout, Spacing } from '@/theme';

type RecipePickerModalProps = {
  visible: boolean;
  mealSlot: MealSlot;
  recipes: Recipe[];
  onClose: () => void;
  onSelect: (recipeId: string) => void;
  onClear: () => void;
};

const SLOT_LABEL: Record<MealSlot, string> = {
  frokost: 'frokost',
  lunsj: 'lunsj',
  middag: 'middag',
  kveldsmat: 'kveldsmat',
};

export function RecipePickerModal({
  visible,
  mealSlot,
  recipes,
  onClose,
  onSelect,
  onClear,
}: RecipePickerModalProps) {
  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) {
      return recipes;
    }
    return recipes.filter((r) => r.name.toLowerCase().includes(t));
  }, [q, recipes]);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.sheet}>
        <View style={styles.handle} />
        <Text style={styles.title}>Velg {SLOT_LABEL[mealSlot]}</Text>
        <SearchBar value={q} onChangeText={setQ} placeholder="Søk i oppskrifter" />
        <Pressable accessibilityRole="button" onPress={onClear} style={styles.clearRow}>
          <Text style={styles.clearText}>Fjern valgt rett</Text>
        </Pressable>
        <View style={styles.listFlex}>
          <FlashList
            data={filtered}
            keyExtractor={(item) => item.id}
            estimatedItemSize={100}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <View style={styles.cardWrap}>
                <RecipeCard recipe={item} onPress={() => onSelect(item.id)} />
              </View>
            )}
          />
        </View>
        <Pressable accessibilityRole="button" onPress={onClose} style={styles.closeBtn}>
          <Text style={styles.closeText}>Lukk</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sheet: {
    flex: 1,
    backgroundColor: Colors.bg,
    paddingTop: Spacing.sm,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.borderMid,
    marginBottom: Spacing.md,
  },
  title: {
    fontFamily: FontFamily.interBold,
    fontSize: FontSize.lg,
    color: Colors.textDarkest,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  clearRow: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.pagePadding,
  },
  clearText: {
    fontFamily: FontFamily.interSemiBold,
    fontSize: FontSize.base,
    color: Colors.error,
  },
  listFlex: {
    flex: 1,
  },
  list: {
    paddingHorizontal: Spacing.pagePadding,
    paddingBottom: Spacing.xxl,
  },
  cardWrap: {
    marginBottom: Spacing.sm,
  },
  closeBtn: {
    padding: Spacing.lg,
    alignItems: 'center',
  },
  closeText: {
    fontFamily: FontFamily.interSemiBold,
    fontSize: FontSize.base,
    color: Colors.primary,
  },
});
