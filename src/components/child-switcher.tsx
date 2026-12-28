import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useChild } from '@/context/child-context';
import { useTheme } from '@/hooks/use-theme';

/** One pill per connected child, for the header band. Hidden when there's only one. */
export function ChildSwitcher() {
  const theme = useTheme();
  const { children } = useAuth();
  const { child, selectChild } = useChild();
  if (children.length < 2) return null;

  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {children.map((c) => {
        const active = c.id === child?.id;
        return (
          <Pressable
            key={c.id}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            accessibilityLabel={c.fullName}
            onPress={() => selectChild(c.id)}
            style={({ pressed }) => [
              styles.pill,
              { backgroundColor: active ? theme.sun : theme.heroSoft },
              pressed && styles.pressed,
            ]}>
            <ThemedText type="smallBold" style={{ color: active ? theme.onSun : theme.onHero }}>
              {c.avatar} {c.firstName}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  pill: { minHeight: 44, justifyContent: 'center', borderRadius: Radius.pill, paddingHorizontal: Spacing.three },
  pressed: { opacity: 0.8 },
});
