import { Pressable, StyleSheet, Text, View } from 'react-native';
import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import type { MealSlot } from '@/services/supabase';
import { BorderRadius, Colors, FontFamily, FontSize, Layout, LineHeight, Spacing } from '@/theme';

export type MealSlotConfig = { slot: MealSlot; label: string; emoji: string };

type DayCardProps = {
  date: Date;
  isToday: boolean;
  expanded: boolean;
  onToggle: () => void;
  slots: MealSlotConfig[];
  /** recipeId eller null per slot */
  resolveRecipeName: (slot: MealSlot) => string | null;
  onSlotPress: (slot: MealSlot) => void;
};

export function DayCard({
  date,
  isToday,
  expanded,
  onToggle,
  slots,
  resolveRecipeName,
  onSlotPress,
}: DayCardProps) {
  const iso = format(date, 'yyyy-MM-dd');
  const dayName = format(date, 'EEEE', { locale: nb });
  const dayNum = format(date, 'd');

  return (
    <View style={[styles.card, isToday && styles.cardToday]}>
      <Pressable
        accessibilityRole="button"
        onPress={onToggle}
        style={styles.header}
      >
        <View style={[styles.dateBadge, isToday && styles.dateBadgeToday]}>
          <Text style={[styles.dateNum, isToday && styles.dateNumToday]}>{dayNum}</Text>
        </View>
        <View style={styles.headerMid}>
          <Text style={styles.dayName}>{dayName}</Text>
          <View style={styles.dots}>
            {slots.map((s) => (
              <View
                key={s.slot}
                style={[
                  styles.dot,
                  resolveRecipeName(s.slot) ? styles.dotOn : styles.dotOff,
                ]}
              />
            ))}
          </View>
        </View>
        <Text style={styles.chev}>{expanded ? '⌄' : '›'}</Text>
      </Pressable>

      {expanded ? (
        <View style={styles.slots}>
          {slots.map((s) => {
            const name = resolveRecipeName(s.slot);
            return (
              <Pressable
                key={`${iso}-${s.slot}`}
                accessibilityRole="button"
                onPress={() => onSlotPress(s.slot)}
                style={styles.slotRow}
              >
                <View style={styles.slotLabel}>
                  <Text style={styles.slotEmoji}>{s.emoji}</Text>
                  <Text style={styles.slotText}>{s.label}</Text>
                </View>
                <Text style={styles.slotValue} numberOfLines={2}>
                  {name ?? 'Trykk for å velge'}
                </Text>
                <Text style={styles.slotIcon}>{name ? '✓' : '+'}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: Colors.borderDark,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.white,
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  cardToday: {
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    minHeight: 56,
  },
  dateBadge: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateBadgeToday: {
    backgroundColor: Colors.primary,
  },
  dateNum: {
    fontFamily: FontFamily.interBold,
    fontSize: FontSize.lg,
    color: Colors.textDarkest,
  },
  dateNumToday: {
    color: Colors.white,
  },
  headerMid: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  dayName: {
    fontFamily: FontFamily.interSemiBold,
    fontSize: FontSize.base,
    color: Colors.textDarkest,
    textTransform: 'capitalize',
  },
  dots: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dotOn: {
    backgroundColor: Colors.primary,
  },
  dotOff: {
    backgroundColor: Colors.borderMid,
  },
  chev: {
    fontSize: FontSize.xl,
    color: Colors.borderMid,
  },
  slots: {
    borderTopWidth: 1,
    borderTopColor: Colors.borderDark,
  },
  slotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 88,
    paddingHorizontal: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderDark,
  },
  slotLabel: {
    width: 110,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  slotEmoji: {
    fontSize: FontSize.md,
  },
  slotText: {
    fontFamily: FontFamily.interMedium,
    fontSize: FontSize.sm,
    color: Colors.textDarkest,
  },
  slotValue: {
    flex: 1,
    fontFamily: FontFamily.interRegular,
    fontSize: FontSize.sm,
    color: Colors.textMid,
    marginHorizontal: Spacing.sm,
  },
  slotIcon: {
    fontSize: FontSize.lg,
    color: Colors.primary,
    width: 28,
    textAlign: 'center',
  },
});
