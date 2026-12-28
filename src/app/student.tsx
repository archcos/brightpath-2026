import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { BackHandler, Pressable, StyleSheet, View } from 'react-native';

import { ActivityCard } from '@/components/activity-card';
import { LessonRow } from '@/components/lesson-card';
import { SubjectIcon } from '@/components/subject-icon';
import { ThemedText } from '@/components/themed-text';
import { Avatar } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { ListRow } from '@/components/ui/list-row';
import { EmptyState, ErrorState, Loading } from '@/components/ui/query-state';
import { Screen } from '@/components/ui/screen';
import { Section } from '@/components/ui/section';
import { Radius, Spacing } from '@/constants/theme';
import { useChild } from '@/context/child-context';
import { useChildProfile, useOverview } from '@/hooks/queries';
import { useTheme } from '@/hooks/use-theme';

const exitStudentMode = () => (router.canGoBack() ? router.back() : router.replace('/profile'));

/**
 * A simplified, child-friendly view. Leaving needs a press-and-hold (and the Android back button is ignored)
 * so a child doesn't drop into Parent Mode by accident. This is a convenience, not a security boundary.
 */
export default function StudentModeScreen() {
  const theme = useTheme();
  const { child } = useChild();
  const overview = useOverview();
  const profile = useChildProfile();
  const data = overview.data;

  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
      return () => sub.remove();
    }, []),
  );

  return (
    <Screen
      tab
      hero={
        <>
      <Pressable
        onLongPress={exitStudentMode}
        delayLongPress={800}
        accessibilityRole="button"
        accessibilityLabel="Return to Parent Mode"
        accessibilityHint="Press and hold to return to Parent Mode"
        style={({ pressed }) => [
          styles.exit,
          { backgroundColor: theme.heroSoft },
          pressed && styles.pressed,
        ]}>
            <Icon name="lock" size={16} color="onHero" />
            <ThemedText type="caption" themeColor="onHero">
              Hold for parent mode
            </ThemedText>
          </Pressable>
          <View style={styles.hero}>
            <Avatar emoji={child?.avatar} size={88} />
            <ThemedText type="title" themeColor="onHero">
              Hi, {child?.firstName}!
            </ThemedText>
          </View>
        </>
      }>

      {overview.isLoading ? (
        <Loading />
      ) : overview.error || !data ? (
        <ErrorState error={overview.error} onRetry={overview.refetch} />
      ) : (
        <>
          <Section title="Today's lessons">
            {data.todayLessons.length === 0 ? (
              <EmptyState icon="book" title="No lessons yet today" />
            ) : (
              data.todayLessons.map((l) => <LessonRow key={l.id} lesson={l} />)
            )}
          </Section>

          {profile.data && (
            <Section title="My subjects">
              <View style={styles.subjects}>
                {profile.data.subjects.map((s) => (
                  <Card key={s.code} style={styles.subject}>
                    <SubjectIcon subject={s} />
                    <ThemedText type="caption" style={styles.center}>
                      {s.name}
                    </ThemedText>
                  </Card>
                ))}
              </View>
            </Section>
          )}

          <Section title="To do">
            {data.needsAttention.length === 0 ? (
              <EmptyState icon="party" title="All done. Great job!" />
            ) : (
              data.needsAttention.map((a) => <ActivityCard key={a.id} activity={a} />)
            )}
          </Section>

          <Card>
            <ListRow icon="bookmarked" tone="warning" title="Saved" onPress={() => router.push('/saved')} />
          </Card>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  exit: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  pressed: { opacity: 0.6 },
  hero: { alignItems: 'center', gap: Spacing.two },
  subjects: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  subject: { width: 100, alignItems: 'center' },
  center: { textAlign: 'center' },
});
