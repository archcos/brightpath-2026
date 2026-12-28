import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** The header band's bell, with how many notifications are unread. */
export function NotificationBell({ unread, href }: { unread: number; href: Href }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={() => router.push(href)}
      accessibilityRole="button"
      accessibilityLabel={`Notifications, ${unread} unread`}
      style={({ pressed }) => [styles.bell, { backgroundColor: theme.heroSoft }, pressed && styles.pressed]}>
      <Icon name="bell" color="onHero" />
      {unread > 0 && (
        <View style={[styles.dot, { backgroundColor: theme.sun }]}>
          <ThemedText type="caption" themeColor="onSun" style={styles.dotText}>
            {unread > 99 ? '99+' : unread}
          </ThemedText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bell: { width: 44, height: 44, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
  dot: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  dotText: { fontSize: 11, lineHeight: 14 },
});
