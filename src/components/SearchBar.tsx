import { StyleSheet, TextInput, View } from 'react-native';
import {
  BorderRadius,
  Colors,
  FontFamily,
  FontSize,
  Layout,
  LineHeight,
  Spacing,
} from '@/theme';

type SearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  accessibilityLabel?: string;
};

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Søk …',
  accessibilityLabel,
}: SearchBarProps) {
  return (
    <View style={styles.wrap}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.textLight}
        style={styles.input}
        accessibilityRole="search"
        accessibilityLabel={accessibilityLabel ?? placeholder}
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderWidth: 1,
    borderColor: Colors.borderDark,
    borderRadius: BorderRadius.md,
    minHeight: Layout.searchBarHeight,
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.white,
  },
  input: {
    minHeight: Layout.minTouchTarget,
    fontFamily: FontFamily.interRegular,
    fontSize: FontSize.base,
    lineHeight: LineHeight.base,
    color: Colors.textDarkest,
    paddingVertical: 0,
  },
});
