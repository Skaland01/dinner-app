import { StyleSheet, Text, View } from 'react-native';
import { Button } from './Button';
import {
  Colors,
  FontFamily,
  FontSize,
  Layout,
  LineHeight,
  Spacing,
} from '@/theme';

type EmptyStateProps = {
  icon: string;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ icon, title, message, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View style={styles.wrap} accessibilityRole="none">
      <Text style={styles.icon} accessibilityElementsHidden>
        {icon}
      </Text>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction ? (
        <View style={styles.action}>
          <Button title={actionLabel} onPress={onAction} variant="primary" />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Layout.minTouchTarget,
    paddingVertical: Spacing.xl,
  },
  icon: {
    fontSize: 56,
    marginBottom: Spacing.md,
  },
  title: {
    fontFamily: FontFamily.interBold,
    fontSize: FontSize.lg,
    lineHeight: LineHeight.lg,
    color: Colors.textDarkest,
    textAlign: 'center',
  },
  message: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.interRegular,
    fontSize: FontSize.base,
    lineHeight: LineHeight.base,
    color: Colors.textMid,
    textAlign: 'center',
  },
  action: {
    marginTop: Spacing.lg,
    width: '100%',
    maxWidth: 320,
  },
});
