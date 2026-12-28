import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { LessonRow } from '@/components/lesson-card';
import { ThemedText } from '@/components/themed-text';
import { Pager } from '@/components/ui/pager';
import { SearchField } from '@/components/ui/search-field';
import { FilterRow, Select } from '@/components/ui/select';
import { EmptyState, ErrorState, Loading } from '@/components/ui/query-state';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useChildProfile, useLessons } from '@/hooks/queries';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import type { LessonRange } from '@/services/brightpath';
import type { Lesson } from '@/types/api';
import { formatRelativeDay } from '@/utils/format';

const RANGES: { value: LessonRange; label: string }[] = [
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
  { value: 'all', label: 'All' },
];

export default function LessonsScreen() {
  const [subject, setSubject] = useState('all');
  const [range, setRange] = useState<LessonRange>('week');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const q = useDebouncedValue(search.trim());
  const profile = useChildProfile();
  // Search runs on the server across every lesson, not just the page on screen.
  const { data, isLoading, error, refetch, isRefetching } = useLessons({
    subject: subject === 'all' ? undefined : subject,
    range,
    q: q || undefined,
    page,
  });

  const groups = useMemo(() => {
    const byDay = new Map<string, Lesson[]>();
    for (const l of data?.lessons ?? []) {
      const day = l.startsAt.slice(0, 10);
      byDay.set(day, [...(byDay.get(day) ?? []), l]);
    }
    return [...byDay.entries()];
  }, [data]);

  const subjects = [
    { value: 'all', label: 'All subjects' },
    ...(profile.data?.subjects ?? []).map((s) => ({ value: s.code, label: s.name })),
  ];

  return (
    <Screen
      tab
      refreshing={isRefetching}
      onRefresh={refetch}
      hero={
        <>
          <ThemedText type="title" themeColor="onHero">
            Lessons
          </ThemedText>
          <SearchField
            value={search}
            onChangeText={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search lessons"
          />
        </>
      }>
      <FilterRow>
        <Select
          compact
          label="Subject"
          options={subjects}
          value={subject}
          onChange={(v) => {
            setSubject(v);
            setPage(1);
          }}
        />
        <Select
          compact
          label="When"
          options={RANGES}
          value={range}
          onChange={(v) => {
            setRange(v);
            setPage(1);
          }}
        />
      </FilterRow>

      {isLoading ? (
        <Loading />
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : groups.length === 0 ? (
        <EmptyState icon="search" title="No lessons found" />
      ) : (
        groups.map(([day, lessons]) => (
          <View key={day} style={styles.gap}>
            <ThemedText type="subtitle">{formatRelativeDay(day)}</ThemedText>
            {lessons.map((l) => (
              <LessonRow key={l.id} lesson={l} />
            ))}
          </View>
        ))
      )}
      <Pager data={data} onChange={setPage} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { gap: Spacing.two },
});
