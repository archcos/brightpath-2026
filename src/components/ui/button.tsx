import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon, type IconName } from '@/components/ui/icon';
import { Radius, Spacing, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  loading?: boolean;
  disabled?: boolean;
  small?: boolean;
  icon?: IconName;
};

export function Button({ label, onPress, variant = 'primary', loading, disabled, small, icon }: ButtonProps) {
  const theme = useTheme();
  const palette: { bg: string; fg: ThemeColor } = {
    primary: { bg: theme.primary, fg: 'onPrimary' as const },
    secondary: { bg: theme.primarySoft, fg: 'primary' as const },
    ghost: { bg: 'transparent', fg: 'primary' as const },
    danger: { bg: theme.dangerSoft, fg: 'danger' as const },
  }[variant];
  const inactive = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        small && styles.small,
        { backgroundColor: palette.bg },
        inactive && styles.dim,
        pressed && styles.pressed,
      ]}>
      {loading ? (
        <ActivityIndicator color={theme[palette.fg]} />
      ) : (
        <>
          {icon && <Icon name={icon} size={20} color={palette.fg} />}
          <ThemedText type="smallBold" themeColor={palette.fg} style={styles.label}>
            {label}
          </ThemedText>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    flexDirection: 'row',
    gap: Spacing.two,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.four,
    alignItems: 'center',
    justifyContent: 'center',
  },
  small: { minHeight: 36, paddingHorizontal: Spacing.three },
  label: { flexShrink: 1, textAlign: 'center' },
  dim: { opacity: 0.5 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
});
