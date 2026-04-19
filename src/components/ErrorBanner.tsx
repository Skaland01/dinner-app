import { StyleSheet, Text, View } from 'react-native';
import { BorderRadius, Colors, FontFamily, FontSize, LineHeight, Spacing } from '@/theme';

type ErrorBannerProps = {
  message: string;
};

export function ErrorBanner({ message }: ErrorBannerProps) {
  if (!message.trim()) {
    return null;
  }

  return (
    <View style={styles.wrap} accessibilityRole="alert">
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: Colors.errorLight,
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.error,
  },
  text: {
    fontFamily: FontFamily.interMedium,
    fontSize: FontSize.sm,
    lineHeight: LineHeight.sm,
    color: Colors.error,
  },
});
