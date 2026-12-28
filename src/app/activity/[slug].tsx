import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ACTIVITY_ICON } from '@/components/activity-card';
import { SubjectIcon } from '@/components/subject-icon';
import { ThemedText } from '@/components/themed-text';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Icon, IconTile } from '@/components/ui/icon';
import { ErrorState, Loading } from '@/components/ui/query-state';
import { Screen } from '@/components/ui/screen';
import { HeaderActionInset, Radius, Spacing } from '@/constants/theme';
import { useActivity, useSetActivityStatus, useToggleSaved } from '@/hooks/queries';
import { useTheme } from '@/hooks/use-theme';
import type { ActivityStatus } from '@/types/api';
import { ACTIVITY_TYPE_LABEL, STATUS_LABEL, activityBadge, formatLongDate } from '@/utils/format';

const STATUSES: ActivityStatus[] = ['not_started', 'in_progress', 'completed'];

export default function ActivityScreen() {
  const theme = useTheme();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { data: activity, isLoading, error, refetch } = useActivity(slug);
  const setStatus = useSetActivityStatus();
  const toggleSaved = useToggleSaved();

  if (isLoading) return <Loading />;
  if (error || !activity) return <ErrorState error={error} onRetry={refetch} />;

  const badge = activityBadge(activity.state, activity.status);

  return (
    <Screen>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable
              hitSlop={12}
              style={{ marginRight: HeaderActionInset }}
              accessibilityRole="button"
              accessibilityLabel={activity.saved ? 'Remove from saved' : 'Save activity'}
              accessibilityState={{ busy: toggleSaved.isPending }}
              disabled={toggleSaved.isPending}
              onPress={() => toggleSaved.mutate({ type: 'activity', itemId: activity.id, saved: activity.saved })}>
              <Icon name={activity.saved ? 'bookmarked' : 'bookmark'} color="primary" />
            </Pressable>
          ),
        }}
      />

      {/* A light tint of the subject color, so dark text stays readable on every subject. */}
      <View style={[styles.hero, { backgroundColor: `${activity.subject.color}22` }]}>
        <IconTile icon={ACTIVITY_ICON[activity.type]} background={activity.subject.color} size={56} />
        <ThemedText type="title">{activity.title}</ThemedText>
        <ThemedText type="small">
          {ACTIVITY_TYPE_LABEL[activity.type]} • {activity.subject.name}
        </ThemedText>
        <Badge label={badge.label} tone={badge.tone} />
      </View>

      <Card>
        <View style={styles.facts}>
          <Fact label={activity.isEvent ? 'Date' : 'Due'} value={formatLongDate(activity.dueOn)} />
          <Fact label="Assigned" value={formatLongDate(activity.assignedOn)} />
          {activity.teacher && <Fact label="Teacher" value={activity.teacher} />}
        </View>
      </Card>

      <Card>
        <ThemedText>{activity.description}</ThemedText>
        {activity.instructions && (
          <>
            <ThemedText type="subtitle">Instructions</ThemedText>
            <ThemedText>{activity.instructions}</ThemedText>
          </>
        )}
        {activity.topics.length > 0 && (
          <>
            <ThemedText type="subtitle">Topics</ThemedText>
            <View style={styles.wrap}>
              {activity.topics.map((t) => (
                <Badge key={t} label={t} tone="primary" />
              ))}
            </View>
          </>
        )}
      </Card>

      {activity.lesson && (
        <Card
          onPress={() => router.push({ pathname: '/lesson/[slug]', params: { slug: activity.lesson!.slug } })}
          accessibilityLabel={`Open lesson: ${activity.lesson.title}`}
          style={styles.row}>
          <SubjectIcon subject={activity.subject} />
          <View style={styles.flex}>
            <ThemedText type="caption" themeColor="textSecondary">
              From the lesson
            </ThemedText>
            <ThemedText type="smallBold">{activity.lesson.title}</ThemedText>
          </View>
          <Icon name="chevronRight" color="textSecondary" />
        </Card>
      )}

      {!activity.isEvent && (
        <Card>
          <ThemedText type="subtitle">How is it going?</ThemedText>
          <View style={styles.segment} accessibilityRole="radiogroup">
            {STATUSES.map((s) => {
              const active = activity.status === s;
              return (
                <Pressable
                  key={s}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active, disabled: setStatus.isPending }}
                  disabled={setStatus.isPending}
                  onPress={() => setStatus.mutate({ slug: activity.slug, status: s })}
                  style={[
                    styles.segmentItem,
                    { borderColor: theme.border, backgroundColor: active ? theme.primary : theme.backgroundElement },
                  ]}>
                  <ThemedText type="smallBold" style={{ color: active ? theme.onPrimary : theme.text }}>
                    {STATUS_LABEL[s]}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
          {setStatus.error && (
            <ThemedText type="caption" themeColor="danger">
              {setStatus.error.message}
            </ThemedText>
          )}
        </Card>
      )}
    </Screen>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <ThemedText type="label" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type="smallBold">{value}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { gap: Spacing.two, padding: Spacing.four, borderRadius: Radius.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  flex: { flex: 1 },
  facts: { flexDirection: 'row', flexWrap: 'wrap', rowGap: Spacing.three },
  fact: { width: '50%', gap: Spacing.half, paddingRight: Spacing.two },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  segment: { flexDirection: 'row', gap: Spacing.two, flexWrap: 'wrap' },
  segmentItem: {
    flexGrow: 1,
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.pill,
    paddingVertical: Spacing.two + 2,
    paddingHorizontal: Spacing.two,
  },
});
