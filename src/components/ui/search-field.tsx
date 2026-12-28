import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** A search box. The placeholder doubles as its screen-reader label. */
export function SearchField(props: TextInputProps & { placeholder: string }) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.box, { backgroundColor: theme.backgroundElement, borderColor: focused ? theme.primary : theme.border }]}>
      <Icon name="search" size={20} color="textSecondary" />
      <TextInput
        placeholderTextColor={theme.textSecondary}
        accessibilityLabel={props.placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={100}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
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
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
  },
  // minWidth 0: on web an <input> otherwise keeps its intrinsic width and overflows narrow screens.
  input: { outlineStyle: 'solid', outlineWidth: 0, flex: 1, minWidth: 0, minHeight: 48, fontFamily: Fonts.regular, fontSize: 16 },
});
