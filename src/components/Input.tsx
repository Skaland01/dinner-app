import type { ReactNode } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import {
  BorderRadius,
  Colors,
  FontFamily,
  FontSize,
  Layout,
  LineHeight,
  Spacing,
} from '@/theme';

type InputProps = TextInputProps & {
  label?: string;
  error?: string;
  rightIcon?: ReactNode;
};

export function Input({
  label,
  error,
  rightIcon,
  style,
  onBlur,
  ...rest
}: InputProps) {
  const hasError = Boolean(error?.trim());

  return (
    <View style={styles.wrap}>
      {label ? (
        <Text style={styles.label} accessibilityRole="text">
          {label}
        </Text>
      ) : null}
      <View
        style={[
          styles.fieldRow,
          {
            borderColor: hasError ? Colors.error : Colors.borderDark,
          },
        ]}
      >
        <TextInput
          placeholderTextColor={Colors.textLight}
          style={[styles.input, style]}
          onBlur={onBlur}
          accessibilityLabel={label ? `${label}. ${rest.placeholder ?? ''}` : rest.placeholder}
          {...rest}
        />
        {rightIcon ? <View style={styles.iconSlot}>{rightIcon}</View> : null}
      </View>
      {hasError ? (
        <Text style={styles.error} accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
  },
  label: {
    fontFamily: FontFamily.interMedium,
    fontSize: FontSize.sm,
    lineHeight: LineHeight.sm,
    color: Colors.textMid,
    marginBottom: Spacing.xs,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    minHeight: Layout.inputHeight,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.white,
  },
  input: {
    flex: 1,
    minHeight: Layout.minTouchTarget,
    fontFamily: FontFamily.interRegular,
    fontSize: FontSize.base,
    lineHeight: LineHeight.base,
    color: Colors.textDarkest,
    paddingVertical: Spacing.sm,
  },
  iconSlot: {
    marginLeft: Spacing.sm,
    minWidth: Layout.minTouchTarget,
    minHeight: Layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.interRegular,
    fontSize: FontSize.sm,
    lineHeight: LineHeight.sm,
    color: Colors.error,
  },
});
