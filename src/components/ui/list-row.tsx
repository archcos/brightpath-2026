import { type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Avatar } from '@/components/ui/avatar';
import { Icon, IconTile, type IconName, type Tone } from '@/components/ui/icon';
import { Spacing } from '@/constants/theme';

type ListRowProps = {
  icon?: IconName;
  tone?: Tone;
  /** Someone's initials instead of an icon. */
  person?: { firstName: string; lastName: string };
  title: string;
  subtitle?: string;
  right?: ReactNode;
  onPress?: () => void;
};

export function ListRow({ icon, tone, person, title, subtitle, right, onPress }: ListRowProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {icon && <IconTile icon={icon} tone={tone} size={38} />}
      {person && <Avatar person={person} />}
      <View style={styles.text}>
        <ThemedText type="smallBold">{title}</ThemedText>
        {subtitle && (
          <ThemedText type="caption" themeColor="textSecondary">
            {subtitle}
          </ThemedText>
        )}
      </View>
      {right ?? (onPress && <Icon name="chevronRight" color="textSecondary" />)}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    minHeight: 48,
    paddingVertical: Spacing.one,
  },
  text: { flex: 1, gap: Spacing.half },
  pressed: { opacity: 0.6 },
});
