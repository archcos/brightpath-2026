import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { AvatarColors, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { AvatarColor } from '@/types/api';

export type AvatarPerson = { firstName: string; lastName: string; avatarColor?: AvatarColor | null };

type AvatarProps = {
  person?: AvatarPerson | null;
  /** The child's emoji instead of initials; only for the child's own screen. */
  emoji?: string;
  size?: number;
};

/** A person's initials in a circle, in the color they picked. */
export function Avatar({ person, emoji, size = 44 }: AvatarProps) {
  const theme = useTheme();
  const text = emoji ?? (person ? `${person.firstName.charAt(0)}${person.lastName.charAt(0)}`.toUpperCase() : '');
  const color = person?.avatarColor && AvatarColors[person.avatarColor];
  const fontSize = size * (emoji ? 0.55 : 0.36);
  return (
    <View aria-hidden style={[styles.circle, { width: size, height: size, backgroundColor: color || theme.primarySoft }]}>
      <ThemedText type="smallBold" themeColor={color ? 'onHero' : 'primary'} style={{ fontSize, lineHeight: fontSize * 1.3 }}>
        {text}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
});
