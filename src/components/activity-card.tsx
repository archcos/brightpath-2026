import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { IconTile, type IconName } from '@/components/ui/icon';
import { Spacing } from '@/constants/theme';
import type { Activity, ActivityType } from '@/types/api';
import { ACTIVITY_TYPE_LABEL, activityBadge, dueLabel, formatRelativeDay } from '@/utils/format';

export const ACTIVITY_ICON: Record<ActivityType, IconName> = {
  assignment: 'assignment',
  homework: 'assignment',
  activity: 'activities',
  quiz: 'quiz',
  exam: 'exam',
  project: 'project',
  presentation: 'speech',
  school_event: 'party',
  parent_meeting: 'people',
  field_trip: 'bus',
};

export function ActivityCard({ activity }: { activity: Activity }) {
  const badge = activityBadge(activity.state, activity.status);
  const due = activity.isEvent ? formatRelativeDay(activity.dueOn) : dueLabel(activity.dueOn);
  return (
    <Card
      onPress={() => router.push({ pathname: '/activity/[slug]', params: { slug: activity.slug } })}
      accessibilityLabel={`${ACTIVITY_TYPE_LABEL[activity.type]}: ${activity.title}, ${activity.subject.name}, ${due}, ${badge.label}`}
      style={styles.row}>
      <IconTile icon={ACTIVITY_ICON[activity.type]} background={activity.subject.color} />
      <View style={styles.flex}>
        <ThemedText type="smallBold">{activity.title}</ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          {activity.subject.name} • {due}
        </ThemedText>
        <View style={styles.badges}>
          <Badge label={badge.label} tone={badge.tone} />
          {activity.reviewSuggested && activity.state !== 'completed' && <Badge label="Review Suggested" tone="primary" />}
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  flex: { flex: 1, gap: Spacing.one },
  badges: { flexDirection: 'row', gap: Spacing.one, flexWrap: 'wrap' },
});
