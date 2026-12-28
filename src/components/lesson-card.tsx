import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { SubjectIcon } from '@/components/subject-icon';
import { ThemedText } from '@/components/themed-text';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Spacing } from '@/constants/theme';
import type { Lesson } from '@/types/api';
import { formatTime } from '@/utils/format';

/** Compact lesson row; opens the summary once it's ready. */
export function LessonRow({ lesson }: { lesson: Lesson }) {
  const ready = lesson.summaryStatus === 'ready';
  return (
    <Card
      onPress={ready ? () => router.push({ pathname: '/lesson/[slug]', params: { slug: lesson.slug } }) : undefined}
      accessibilityLabel={`${lesson.subject.name}: ${lesson.title}`}
      style={styles.row}>
      <SubjectIcon subject={lesson.subject} />
      <View style={styles.flex}>
        <ThemedText type="smallBold">{lesson.title}</ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          {lesson.subject.name} • {formatTime(lesson.startsAt)}
        </ThemedText>
      </View>
      {ready ? <Icon name="chevronRight" color="textSecondary" /> : <View><Badge label="Preparing" /></View>}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  flex: { flex: 1, gap: Spacing.half },
});
