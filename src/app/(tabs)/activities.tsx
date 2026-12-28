import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { ActivityCard } from '@/components/activity-card';
import { StatGrid, StatTile } from '@/components/stat-tile';
import { ThemedText } from '@/components/themed-text';
import { Badge } from '@/components/ui/badge';
import type { IconName, Tone } from '@/components/ui/icon';
import { Pager } from '@/components/ui/pager';
import { Select } from '@/components/ui/select';
import { EmptyState, ErrorState, Loading } from '@/components/ui/query-state';
import { Screen } from '@/components/ui/screen';
import { useActivities } from '@/hooks/queries';
import type { ActivityGroup, ActivityStateFilter } from '@/services/brightpath';

const GROUPS: { value: ActivityGroup | 'all'; label: string }[] = [
  { value: 'all', label: 'All types' },
  { value: 'assignments', label: 'Assignments' },
  { value: 'quizzes', label: 'Quizzes' },
  { value: 'exams', label: 'Exams' },
  { value: 'projects', label: 'Projects' },
  { value: 'events', label: 'Events' },
];

const STATES: { value: ActivityStateFilter; label: string; icon: IconName; tone: Tone }[] = [
  { value: 'upcoming', label: 'Upcoming', icon: 'calendar', tone: 'primary' },
  { value: 'overdue', label: 'Overdue', icon: 'warning', tone: 'danger' },
  { value: 'completed', label: 'Done', icon: 'check', tone: 'success' },
];

const EMPTY_TITLE: Record<ActivityStateFilter, string> = {
  upcoming: 'Nothing coming up',
  completed: 'Nothing completed yet',
  overdue: 'All caught up!',
};

const pick =<T extends string>(options: { value: T }[], value: string | undefined, fallback: T): T =>
  options.find((o) => o.value === value)?.value ?? fallback;

export default function ActivitiesScreen() {
  // Filters live in the URL so other screens can link here pre-filtered (e.g. Home → overdue).
  const params = useLocalSearchParams<{ group?: string; state?: string }>();
  const group = pick(GROUPS, params.group, 'all');
  const state = pick(STATES, params.state, 'upcoming');
  const setGroup = (value: ActivityGroup | 'all') => router.setParams({ group: value });
  const setState = (value: ActivityStateFilter) => router.setParams({ state: value });
  // The page belongs to the current filters, so linking here with other filters starts on page 1.
  const [paging, setPaging] = useState({ filters: '', page: 1 });
  const filters = `${group}:${state}`;
  const page = paging.filters === filters ? paging.page : 1;
  const { data, isLoading, error, refetch, isRefetching } = useActivities({
    group: group === 'all' ? undefined : group,
    state,
    page,
  });

  return (
    <Screen
      tab
      refreshing={isRefetching}
      onRefresh={refetch}
      hero={
        <>
          <ThemedText type="title" themeColor="onHero">
            Activities
          </ThemedText>
          {!!data?.counts.dueToday && <Badge label={`${data.counts.dueToday} due today`} tone="warning" />}
        </>
      }>
      {data && (
        <StatGrid>
          {STATES.map((s) => (
            <StatTile
              key={s.value}
              icon={s.icon}
              tone={s.tone}
              label={s.label}
              value={data.counts[s.value]}
              selected={s.value === state}
              onPress={() => setState(s.value)}
            />
          ))}
        </StatGrid>
      )}

      <Select label="Type" options={GROUPS} value={group} onChange={setGroup} />

      {isLoading ? (
        <Loading />
      ) : error || !data ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.activities.length === 0 ? (
        <EmptyState icon={state === 'overdue' ? 'party' : 'activities'} title={EMPTY_TITLE[state]} />
      ) : (
        data.activities.map((a) => <ActivityCard key={a.id} activity={a} />)
      )}
      <Pager data={data} onChange={(p) => setPaging({ filters, page: p })} />
    </Screen>
  );
}
