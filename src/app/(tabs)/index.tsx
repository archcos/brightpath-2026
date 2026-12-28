import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ActivityCard } from '@/components/activity-card';
import { ChildSwitcher } from '@/components/child-switcher';
import { LessonRow } from '@/components/lesson-card';
import { StatGrid, StatTile } from '@/components/stat-tile';
import { ThemedText } from '@/components/themed-text';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { EmptyState, ErrorState, Loading } from '@/components/ui/query-state';
import { Screen } from '@/components/ui/screen';
import { Section } from '@/components/ui/section';
import { Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useChild } from '@/context/child-context';
import { useOverview } from '@/hooks/queries';
import { useTheme } from '@/hooks/use-theme';
import { greeting, sectionName } from '@/utils/format';

/** Home is a glance: the full lists live in the Lessons, Activities and Calendar tabs. */
const PREVIEW = 2;

export default function HomeScreen() {
  const theme = useTheme();
  const { user: parent } = useAuth();
  const { child } = useChild();
  const { data, isLoading, error, refetch, isRefetching } = useOverview();

  if (!child) {
    return (
      <Screen
        tab
        hero={
          <ThemedText type="title" themeColor="onHero">
            Welcome, {parent?.firstName}!
          </ThemedText>
        }>
        <EmptyState icon="child" title="Connect your child" message="You'll need the one-time code from their teacher." />
        <Button icon="plus" label="Connect a child" onPress={() => router.push('/connect-child')} />
      </Screen>
    );
  }

  const unread = data?.unreadNotifications ?? 0;
  return (
    <Screen
      tab
      refreshing={isRefetching}
      onRefresh={refetch}
      hero={
        <>
          <View style={styles.header}>
            <Avatar emoji={child.avatar} size={60} />
            <View style={styles.flex}>
              <ThemedText type="small" themeColor="onHeroMuted">
                {greeting()}, {parent?.firstName}
              </ThemedText>
              <ThemedText type="title" themeColor="onHero">
                {child.firstName}&apos;s day
              </ThemedText>
              <ThemedText type="caption" themeColor="onHeroMuted">
                {sectionName(child.grade, child.section)}
              </ThemedText>
            </View>
            <Pressable
              onPress={() => router.push('/notifications')}
              accessibilityRole="button"
              accessibilityLabel={`Notifications, ${unread} unread`}
              style={({ pressed }) => [styles.bell, { backgroundColor: theme.heroSoft }, pressed && styles.pressed]}>
              <Icon name="bell" color="onHero" />
              {unread > 0 && (
                <View style={[styles.dot, { backgroundColor: theme.sun }]}>
                  <ThemedText type="caption" themeColor="onSun" style={styles.dotText}>
                    {unread}
                  </ThemedText>
                </View>
              )}
            </Pressable>
          </View>
          <ChildSwitcher />
        </>
      }>
      {isLoading ? (
        <Loading />
      ) : error || !data ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : (
        <>
          <StatGrid>
            <StatTile
              icon="book"
              tone="primary"
              value={data.stats.lessonsToday}
              label="Lessons today"
              onPress={() => router.navigate('/lessons')}
            />
            <StatTile
              icon="assignment"
              tone="warning"
              value={data.stats.tasksDue}
              label="Tasks due"
              onPress={() => router.navigate({ pathname: '/activities', params: { state: 'upcoming', group: 'all' } })}
            />
          </StatGrid>

          {data.needsAttention.length > 0 && (
            <Section
              title="Needs attention"
              action={
                data.needsAttention.length > PREVIEW
                  ? {
                      label: `See all ${data.needsAttention.length}`,
                      href: { pathname: '/activities', params: { state: 'overdue', group: 'all' } },
                    }
                  : undefined
              }>
              {data.needsAttention.slice(0, PREVIEW).map((a) => (
                <ActivityCard key={a.id} activity={a} />
              ))}
            </Section>
          )}

          <Section title="Learned today" action={{ label: 'See all', href: '/lessons' }}>
            {data.todayLessons.length === 0 ? (
              <EmptyState icon="book" title="No lessons yet today" />
            ) : (
              data.todayLessons.map((l) => <LessonRow key={l.id} lesson={l} />)
            )}
          </Section>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  flex: { flex: 1 },
  bell: { width: 48, height: 48, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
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
  dotText: { fontSize: 11, lineHeight: 14, fontWeight: 800 },
});
