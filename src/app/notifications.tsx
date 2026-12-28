import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { NOTIFICATION_ICON } from '@/components/notification-icon';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { IconTile } from '@/components/ui/icon';
import { Pager } from '@/components/ui/pager';
import { EmptyState, ErrorState, Loading } from '@/components/ui/query-state';
import { Screen } from '@/components/ui/screen';
import { HeaderActionInset, Spacing } from '@/constants/theme';
import { useNotifications, useReadNotifications } from '@/hooks/queries';
import { useTheme } from '@/hooks/use-theme';
import type { AppNotification } from '@/types/api';
import { formatTimeAgo } from '@/utils/format';
import { notificationHref } from '@/utils/notification-link';

export default function NotificationsScreen() {
  const theme = useTheme();
  const [page, setPage] = useState(1);
  const { data, isLoading, error, refetch, isRefetching } = useNotifications(page);
  const read = useReadNotifications();
  const hasUnread = data?.notifications.some((n) => !n.read);

  const open = (n: AppNotification) => {
    if (!n.read) read.mutate(n.id);
    const href = notificationHref(n.link);
    if (href) router.push(href);
  };

  return (
    <Screen refreshing={isRefetching} onRefresh={refetch}>
      <Stack.Screen
        options={{
          headerRight: () =>
            hasUnread ? (
              <Pressable onPress={() => read.mutate(undefined)} hitSlop={8} accessibilityRole="button" style={{ marginRight: HeaderActionInset }}>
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
        data.notifications.map((n) => (
          <Card
            key={n.id}
            onPress={() => open(n)}
            tone={n.read ? 'backgroundElement' : 'primarySoft'}
            style={styles.row}
            accessibilityLabel={`${n.read ? '' : 'Unread. '}${n.title}. ${n.body}`}>
            <IconTile {...NOTIFICATION_ICON[n.type]} />
            <View style={styles.flex}>
              <ThemedText type="smallBold">{n.title}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {n.body}
              </ThemedText>
              <ThemedText type="caption" themeColor="textSecondary">
                {formatTimeAgo(n.createdAt)}
              </ThemedText>
            </View>
            {!n.read && <View style={[styles.dot, { backgroundColor: theme.primary }]} />}
          </Card>
        ))
      )}
      <Pager data={data} onChange={setPage} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: Spacing.three, alignItems: 'flex-start' },
  flex: { flex: 1, gap: Spacing.half },
  dot: { width: 10, height: 10, borderRadius: 5, marginTop: 6 },
});
