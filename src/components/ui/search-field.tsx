import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** A rounded search box. The placeholder doubles as its screen-reader label. */
export function SearchField(props: TextInputProps & { placeholder: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.box, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
      <Icon name="search" size={20} color="textSecondary" />
      <TextInput
        placeholderTextColor={theme.textSecondary}
        accessibilityLabel={props.placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={100}
        {...props}
        style={[styles.input, { color: theme.text }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.three,
  },
  // minWidth 0: on web an <input> otherwise keeps its intrinsic width and overflows narrow screens.
  input: { flex: 1, minWidth: 0, minHeight: 48, fontSize: 16 },
});
