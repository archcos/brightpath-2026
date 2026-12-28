import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type AvatarProps = {
  person?: { firstName: string; lastName: string } | null;
  /** The child's emoji instead of initials; only for the child's own screen. */
  emoji?: string;
  size?: number;
};

/** A person's initials in a circle. */
export function Avatar({ person, emoji, size = 44 }: AvatarProps) {
  const theme = useTheme();
  const text = emoji ?? (person ? `${person.firstName.charAt(0)}${person.lastName.charAt(0)}`.toUpperCase() : '');
  const fontSize = size * (emoji ? 0.55 : 0.36);
  return (
    <View aria-hidden style={[styles.circle, { width: size, height: size, backgroundColor: theme.primarySoft }]}>
      <ThemedText type="smallBold" themeColor="primary" style={{ fontSize, lineHeight: fontSize * 1.3 }}>
        {text}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
});
