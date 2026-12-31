import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { SubjectIcon } from '@/components/subject-icon';
import { ThemedText } from '@/components/themed-text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon, IconTile, type IconName } from '@/components/ui/icon';
import { ErrorState, Loading } from '@/components/ui/query-state';
import { Screen } from '@/components/ui/screen';
import { HeaderActionInset, Radius, Spacing } from '@/constants/theme';
import { useLesson, useMarkLessonViewed, useSetActivityStatus, useToggleSaved } from '@/hooks/queries';
import { useTheme } from '@/hooks/use-theme';
import { activityBadge, formatMonthDay, formatRelativeDay, formatTime } from '@/utils/format';

export default function LessonScreen() {
  const theme = useTheme();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { data: lesson, isLoading, error, refetch } = useLesson(slug);
  const markViewed = useMarkLessonViewed();
  const toggleSaved = useToggleSaved();
  const setStatus = useSetActivityStatus();

  useEffect(() => {
    if (lesson?.summaryStatus === 'ready') markViewed.mutate(lesson.slug);
    // Record a view once per lesson load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson?.slug, lesson?.summaryStatus]);

  if (isLoading) return <Loading />;
  if (error || !lesson) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <Screen>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable
              hitSlop={12}
              style={{ marginRight: HeaderActionInset }}
              accessibilityRole="button"
              accessibilityLabel={lesson.saved ? 'Remove from saved' : 'Save lesson'}
              accessibilityState={{ busy: toggleSaved.isPending }}
              disabled={toggleSaved.isPending}
              onPress={() => toggleSaved.mutate({ type: 'lesson', itemId: lesson.id, saved: lesson.saved })}>
              <Icon name={lesson.saved ? 'bookmarked' : 'bookmark'} color="primary" />
            </Pressable>
          ),
        }}
      />

      {/* A light tint of the subject color, so dark text stays readable on every subject. */}
      <View style={[styles.hero, { backgroundColor: `${lesson.subject.color}22` }]}>
        <SubjectIcon subject={lesson.subject} size={56} />
        <ThemedText type="title">{lesson.title}</ThemedText>
        <ThemedText type="small">
          {lesson.subject.name} • {lesson.teacher}
        </ThemedText>
        <ThemedText type="small">
          {formatRelativeDay(lesson.startsAt)}, {formatTime(lesson.startsAt)} • {lesson.durationMin} min
        </ThemedText>
        {lesson.summaryLive && <Badge label="Class in progress" tone="danger" />}
      </View>

      {lesson.summaryStatus !== 'ready' ? (
        <Card>
          <Heading icon="waiting" title="Summary on its way" />
          <ThemedText type="small" themeColor="textSecondary">
            We&apos;ll notify you when it&apos;s ready.
          </ThemedText>
        </Card>
      ) : (
        <>
          <Card>
            <Heading icon="lessons" title="What they learned" />
            <ThemedText>{lesson.summary}</ThemedText>
          </Card>

          <Card>
            <Heading icon="check" title="Key points" />
            {lesson.keyPoints.map((p, i) => (
              <View key={i} style={styles.point}>
                <View style={[styles.number, { backgroundColor: theme.sun }]}>
                  <ThemedText type="caption" themeColor="onSun">
                    {i + 1}
                  </ThemedText>
                </View>
                <ThemedText style={styles.flex}>{p.text}</ThemedText>
              </View>
            ))}
          </Card>

          <Card>
            <Heading icon="book" title="Words to know" />
            <ThemedText type="caption" themeColor="textSecondary">
              Tap to save
            </ThemedText>
            <View style={styles.wrap}>
              {lesson.words.map((w) => (
                <Pressable
                  key={w.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: w.saved, disabled: toggleSaved.isPending }}
                  accessibilityLabel={`${w.word}${w.saved ? ', saved' : ''}`}
                  disabled={toggleSaved.isPending}
                  onPress={() => toggleSaved.mutate({ type: 'word', itemId: w.id, saved: w.saved })}
                  style={[
                    styles.word,
                    { backgroundColor: w.saved ? theme.primary : theme.primarySoft },
                  ]}>
                  <ThemedText type="smallBold" style={{ color: w.saved ? theme.onPrimary : theme.primary }}>
                    {w.saved ? '★ ' : ''}
                    {w.word}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
          </Card>

          {lesson.rememberThis && (
            <Card tone="warningSoft">
              <Heading icon="lightbulb" title="Remember" />
              <ThemedText>{lesson.rememberThis}</ThemedText>
            </Card>
          )}

          {(lesson.askChild || lesson.tryTogether) && (
            <Card tone="primarySoft">
              <Heading icon="home" title="Try at home" />
              {lesson.askChild && <Tip icon="speech" label="Ask" text={`“${lesson.askChild}”`} />}
              {lesson.tryTogether && <Tip icon="people" label="Do together" text={lesson.tryTogether} />}
            </Card>
          )}
        </>
      )}

      {lesson.activities.length > 0 && (
        <Card>
          <Heading icon="assignment" title="Schoolwork" />
          {lesson.activities.map((a) => {
            const badge = activityBadge(a.state, a.status);
            return (
              <View key={a.id} style={styles.activity}>
                <ThemedText type="smallBold">{a.title}</ThemedText>
                <View style={styles.row}>
                  <Badge label={badge.label} tone={badge.tone} />
                  <ThemedText type="caption" themeColor="textSecondary">
                    Due {formatMonthDay(a.dueOn)}
                  </ThemedText>
                </View>
                <View style={styles.row}>
                  <Button
                    small
                    variant="secondary"
                    label="View"
                    onPress={() => router.push({ pathname: '/activity/[slug]', params: { slug: a.slug } })}
                  />
                  {!a.isEvent && a.status !== 'completed' && (
                    <Button
                      small
                      variant="ghost"
                      label="Mark done"
                      loading={setStatus.isPending && setStatus.variables?.slug === a.slug}
                      onPress={() => setStatus.mutate({ slug: a.slug, status: 'completed' })}
                    />
                  )}
                </View>
              </View>
            );
          })}
        </Card>
      )}

      {lesson.summaryStatus === 'ready' && (
        <ThemedText type="caption" themeColor="textSecondary" style={styles.center}>
          Made with AI. Check with the teacher for anything important.
        </ThemedText>
      )}
    </Screen>
  );
}

function Heading({ icon, title }: { icon: IconName; title: string }) {
  return (
    <View style={styles.row}>
      <Icon name={icon} color="primary" />
      <ThemedText type="subtitle">{title}</ThemedText>
    </View>
  );
}

function Tip({ icon, label, text }: { icon: IconName; label: string; text: string }) {
  return (
    <View style={styles.point}>
      <IconTile icon={icon} size={36} />
      <View style={styles.flex}>
        <ThemedText type="smallBold">{label}</ThemedText>
        <ThemedText type="small">{text}</ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { gap: Spacing.two, padding: Spacing.four, borderRadius: Radius.lg },
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, flexWrap: 'wrap' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  word: { borderRadius: Radius.pill, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two },
  point: { flexDirection: 'row', gap: Spacing.two + Spacing.one, marginTop: Spacing.one },
  number: { width: 24, height: 24, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  activity: { gap: Spacing.two, paddingTop: Spacing.two },
});
