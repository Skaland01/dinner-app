import { Pressable, StyleSheet, Text } from 'react-native';
import {
  BorderRadius,
  Colors,
  FontFamily,
  FontSize,
  Layout,
  LineHeight,
  Spacing,
} from '@/theme';

type FilterPillProps = {
  label: string;
  isActive: boolean;
  onPress: () => void;
};

export function FilterPill({ label, isActive, onPress }: FilterPillProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isActive }}
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        isActive ? styles.pillActive : styles.pillIdle,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.text, isActive ? styles.textActive : styles.textIdle]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: Spacing.md,
    minHeight: Layout.minTouchTarget,
    justifyContent: 'center',
    borderRadius: BorderRadius.round,
    borderWidth: 1,
  },
  pillActive: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },
  pillIdle: {
    backgroundColor: Colors.white,
    borderColor: Colors.borderDark,
  },
  pressed: {
    opacity: 0.9,
  },
  text: {
    fontFamily: FontFamily.interSemiBold,
    fontSize: FontSize.sm,
    lineHeight: LineHeight.sm,
  },
  textActive: {
    color: Colors.primary,
  },
  textIdle: {
    color: Colors.textMid,
  },
});
