import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Colors,
  FontFamily,
  FontSize,
  Layout,
  LineHeight,
  Spacing,
} from '@/theme';

type ListItemProps = {
  title: string;
  subtitle?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
};

export function ListItem({
  title,
  subtitle,
  leftIcon,
  rightIcon,
  onPress,
  accessibilityLabel,
}: ListItemProps) {
  const label = accessibilityLabel ?? (subtitle ? `${title}, ${subtitle}` : title);

  const inner = (
    <>
      {leftIcon ? <View style={styles.left}>{leftIcon}</View> : null}
      <View style={styles.textBlock}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {rightIcon ? <View style={styles.right}>{rightIcon}</View> : null}
    </>
  );

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      >
        {inner}
      </Pressable>
    );
  }

  return (
    <View style={styles.row} accessibilityLabel={label}>
      {inner}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: Layout.listItemMinHeight,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  pressed: {
    backgroundColor: Colors.surface2,
  },
  left: {
    marginRight: Spacing.md,
    minWidth: Layout.minTouchTarget,
    minHeight: Layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontFamily: FontFamily.interSemiBold,
    fontSize: FontSize.base,
    lineHeight: LineHeight.base,
    color: Colors.textDarkest,
  },
  subtitle: {
    marginTop: 2,
    fontFamily: FontFamily.interRegular,
    fontSize: FontSize.sm,
    lineHeight: LineHeight.sm,
    color: Colors.textMid,
  },
  right: {
    marginLeft: Spacing.sm,
    minWidth: Layout.minTouchTarget,
    minHeight: Layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
