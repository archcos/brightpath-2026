import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ActivityCard } from '@/components/activity-card';
import { ChildSwitcher } from '@/components/child-switcher';
import { LessonRow } from '@/components/lesson-card';
import { NotificationBell } from '@/components/notification-bell';
import { StatGrid, StatTile } from '@/components/stat-tile';
import { ThemedText } from '@/components/themed-text';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState, Loading } from '@/components/ui/query-state';
import { Screen } from '@/components/ui/screen';
import { Section } from '@/components/ui/section';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useChild } from '@/context/child-context';
import { useOverview } from '@/hooks/queries';
import { greeting, sectionName } from '@/utils/format';

/** Home is a glance: the full lists live in the Lessons, Activities and Calendar tabs. */
const PREVIEW = 2;

export default function HomeScreen() {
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

  return (
    <Screen
      tab
      refreshing={isRefetching}
      onRefresh={refetch}
      hero={
        <>
          <View style={styles.header}>
            <Avatar person={child} size={56} />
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
            <NotificationBell unread={data?.unreadNotifications ?? 0} href="/notifications" />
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
});
