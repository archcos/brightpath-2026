import { router, Stack } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { NOTIFICATION_ICON } from '@/components/notification-icon';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { IconTile } from '@/components/ui/icon';
import { Pager } from '@/components/ui/pager';
import { EmptyState, ErrorState, Loading } from '@/components/ui/query-state';
import { Screen } from '@/components/ui/screen';
import { HeaderActionInset, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { AppNotification, Paged } from '@/types/api';
import { formatTimeAgo } from '@/utils/format';
import { notificationHref } from '@/utils/notification-link';

type NotificationListProps = {
  query: {
    data?: Paged & { notifications: AppNotification[] };
    isLoading: boolean;
    isRefetching: boolean;
    error: Error | null;
    refetch: () => void;
  };
  onPage: (page: number) => void;
  /** Marks one notification read, or all of them without an id. */
  onRead: (id?: number) => void;
  hasUnread?: boolean;
};

/** The notifications screen, shared by parents and teachers. */
export function NotificationList({ query, onPage, onRead, hasUnread }: NotificationListProps) {
  const theme = useTheme();
  const { data, isLoading, isRefetching, error, refetch } = query;

  const open = (n: AppNotification) => {
    if (!n.read) onRead(n.id);
    const href = notificationHref(n.link);
    if (href) router.push(href);
  };

  return (
    <Screen refreshing={isRefetching} onRefresh={refetch}>
      <Stack.Screen
        options={{
          headerRight: () =>
            hasUnread ? (
              <Pressable onPress={() => onRead()} hitSlop={8} accessibilityRole="button" style={{ marginRight: HeaderActionInset }}>
                <ThemedText type="link">Mark all read</ThemedText>
              </Pressable>
            ) : null,
        }}
      />
      {isLoading ? (
        <Loading />
      ) : error || !data ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.notifications.length === 0 ? (
        <EmptyState icon="bell" title="All caught up!" />
      ) : (
        <Card style={styles.list}>
          {data.notifications.map((n, i) => (
            <Pressable
              key={n.id}
              onPress={() => open(n)}
              accessibilityRole="button"
              accessibilityLabel={`${n.read ? '' : 'Unread. '}${n.title}. ${n.body}`}
              style={({ pressed }) => [
                styles.row,
                i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: theme.border },
                pressed && styles.pressed,
              ]}>
              <IconTile {...NOTIFICATION_ICON[n.type]} size={38} />
              <View style={styles.flex}>
                <View style={styles.top}>
                  <ThemedText type={n.read ? 'small' : 'smallBold'} style={styles.flex}>
                    {n.title}
                  </ThemedText>
                  <ThemedText type="caption" themeColor="textSecondary">
                    {formatTimeAgo(n.createdAt)}
                  </ThemedText>
                  {!n.read && <View style={[styles.dot, { backgroundColor: theme.primary }]} />}
                </View>
                <ThemedText type="caption" themeColor="textSecondary" numberOfLines={2}>
                  {n.body}
                </ThemedText>
              </View>
            </Pressable>
          ))}
        </Card>
      )}
      <Pager data={data} onChange={onPage} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingVertical: Spacing.one, gap: 0 },
  row: { flexDirection: 'row', gap: Spacing.three, paddingVertical: Spacing.three },
  flex: { flex: 1, gap: Spacing.half },
  top: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  dot: { width: 8, height: 8, borderRadius: 4 },
  pressed: { opacity: 0.6 },
});
