import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { IconTile, type IconName, type Tone } from '@/components/ui/icon';
import { CardShadow, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type StatTileProps = {
  icon: IconName;
  value: number;
  label: string;
  tone: Tone;
  onPress: () => void;
  /** Set when the tiles work as a filter: the current one is outlined. */
  selected?: boolean;
};

/** A number that opens or filters the matching list. */
export function StatTile({ icon, value, label, tone, onPress, selected }: StatTileProps) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${value} ${label}`}
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.tile,
        { backgroundColor: theme.backgroundElement, borderColor: selected ? theme[tone] : theme.border },
        pressed && styles.pressed,
      ]}>
      <View style={styles.top}>
        <IconTile icon={icon} tone={tone} size={36} />
        <ThemedText type="title">{value}</ThemedText>
      </View>
      <ThemedText type="smallBold" numberOfLines={1}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

export function StatGrid({ children }: { children: React.ReactNode }) {
  return <View style={styles.grid}>{children}</View>;
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', gap: Spacing.two },
  tile: { flex: 1, minWidth: 0, gap: Spacing.two, padding: Spacing.two + Spacing.one, borderRadius: Radius.lg, borderWidth: 1, boxShadow: CardShadow },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pressed: { transform: [{ scale: 0.97 }] },
});
