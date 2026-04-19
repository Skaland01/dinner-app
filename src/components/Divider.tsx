import { StyleSheet, View } from 'react-native';
import { Colors } from '@/theme';

type DividerProps = {
  /** Ekstra margin vertikalt */
  spacing?: number;
};

export function Divider({ spacing = 0 }: DividerProps) {
  return <View style={[styles.line, spacing > 0 && { marginVertical: spacing }]} accessibilityRole="none" />;
}

const styles = StyleSheet.create({
  line: {
    height: 1,
    width: '100%',
    backgroundColor: Colors.borderDark,
  },
});
