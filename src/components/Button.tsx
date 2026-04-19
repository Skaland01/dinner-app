import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {
  BorderRadius,
  Colors,
  FontFamily,
  FontSize,
  Layout,
  LineHeight,
  Spacing,
} from '@/theme';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  isLoading?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

const sizeHeights: Record<ButtonSize, number> = {
  sm: 40,
  md: Layout.buttonHeight,
  lg: 56,
};

function variantStyles(variant: ButtonVariant): {
  bg: string;
  border: string;
  borderWidth: number;
  text: string;
} {
  switch (variant) {
    case 'secondary':
      return {
        bg: Colors.white,
        border: Colors.primary,
        borderWidth: 1,
        text: Colors.primary,
      };
    case 'tertiary':
      return {
        bg: 'transparent',
        border: 'transparent',
        borderWidth: 0,
        text: Colors.primary,
      };
    case 'danger':
      return {
        bg: Colors.error,
        border: Colors.error,
        borderWidth: 0,
        text: Colors.white,
      };
    default:
      return {
        bg: Colors.primary,
        border: Colors.primary,
        borderWidth: 0,
        text: Colors.white,
      };
  }
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  isLoading = false,
  style,
  accessibilityLabel,
}: ButtonProps) {
  const vs = variantStyles(variant);
  const h = sizeHeights[size];
  const busy = isLoading || disabled;

  const label = accessibilityLabel ?? title;

  const textColor = disabled && !isLoading ? Colors.textLight : vs.text;

  const content: ReactNode = isLoading ? (
    <ActivityIndicator color={variant === 'secondary' ? Colors.primary : vs.text} accessibilityLabel="Laster" />
  ) : (
    <Text style={[styles.label, { color: textColor }]} numberOfLines={1}>
      {title}
    </Text>
  );

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: busy }}
      disabled={busy}
      onPress={onPress}
      style={({ pressed }) => [
        styles.root,
        {
          minHeight: Math.max(h, Layout.minTouchTarget),
          paddingHorizontal: Spacing.md,
          backgroundColor:
            disabled && (variant === 'primary' || variant === 'danger')
              ? Colors.borderMid
              : disabled && variant === 'secondary'
                ? Colors.surface2
                : vs.bg,
          borderColor: disabled && variant === 'secondary' ? Colors.borderMid : vs.border,
          borderWidth: vs.borderWidth,
          opacity: pressed && !busy ? 0.88 : 1,
        },
        variant === 'tertiary' && styles.tertiaryHit,
        style,
      ]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tertiaryHit: {
    paddingVertical: Spacing.sm,
  },
  label: {
    fontFamily: FontFamily.interSemiBold,
    fontSize: FontSize.sm,
    lineHeight: LineHeight.sm,
  },
});
