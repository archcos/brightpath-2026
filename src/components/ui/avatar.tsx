import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** A person's emoji avatar in a circle. */
export function Avatar({ emoji, size = 44 }: { emoji?: string; size?: number }) {
  const theme = useTheme();
  return (
    <View aria-hidden style={[styles.circle, { width: size, height: size, backgroundColor: theme.primarySoft }]}>
      <ThemedText style={{ fontSize: size * 0.55, lineHeight: size * 0.72 }}>{emoji}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
});
