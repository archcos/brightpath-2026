import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ACTIVITY_ICON } from '@/components/activity-card';
import { SubjectIcon } from '@/components/subject-icon';
import { ThemedText } from '@/components/themed-text';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { IconTile, type IconName, type Tone } from '@/components/ui/icon';
import { ListRow } from '@/components/ui/list-row';
import { ErrorState, Loading } from '@/components/ui/query-state';
import { Screen } from '@/components/ui/screen';
import { Section } from '@/components/ui/section';
import { Radius, Spacing } from '@/constants/theme';
import { useChild } from '@/context/child-context';
import { useWeekly } from '@/hooks/queries';
import { useTheme } from '@/hooks/use-theme';
import { formatMonthDay, formatRelativeDay, plural } from '@/utils/format';

export default function WeeklyScreen() {
  const theme = useTheme();
  const { child } = useChild();
  const { data, isLoading, error, refetch, isRefetching } = useWeekly();

  if (isLoading) return <Loading />;
  if (error || !data) return <ErrorState error={error} onRetry={refetch} />;
  const { stats } = data;

  return (
    <Screen refreshing={isRefetching} onRefresh={refetch}>
      <View style={[styles.band, { backgroundColor: theme.hero }]}>
        <ThemedText type="small" themeColor="onHeroMuted">
          {formatMonthDay(data.start)} – {formatMonthDay(data.end)}
        </ThemedText>
        <ThemedText type="title" themeColor="onHero">
          {child?.firstName}&apos;s week
        </ThemedText>
        <ThemedText type="smallBold" themeColor="sun">
          {plural(stats.lessons, 'lesson')} in class
        </ThemedText>
      </View>

      <Card style={styles.progress}>
        <Progress icon="book" tone="primary" label="Summaries read" value={stats.lessonsReviewed} total={stats.summariesAvailable} />
        <Progress icon="check" tone="success" label="Schoolwork done" value={stats.completed} total={stats.assignments} />
      </Card>

      {(data.comingUp.length > 0 || data.later.length > 0) && (
        <Section title="Coming up">
          <Card>
            {data.comingUp.map((a) => (
              <ListRow
                key={a.id}
                icon={ACTIVITY_ICON[a.type]}
                title={a.title}
                subtitle={formatRelativeDay(a.dueOn)}
                onPress={() => router.push({ pathname: '/activity/[slug]', params: { slug: a.slug } })}
              />
            ))}
            {data.later.length > 0 && (
              <View style={styles.wrap}>
                {data.later.map((l) => (
                  <Badge key={l} label={l} tone="neutral" />
                ))}
              </View>
            )}
          </Card>
        </Section>
      )}

      {data.learned.length > 0 && (
        <Section title="Learned this week">
          {data.learned.map((l) => (
            <Card
              key={l.slug}
              onPress={() => router.push({ pathname: '/lesson/[slug]', params: { slug: l.slug } })}
              accessibilityLabel={`${l.subject}: ${l.title}`}
              style={styles.row}>
              <SubjectIcon subject={{ name: l.subject, color: l.color }} />
              <View style={styles.flex}>
                <ThemedText type="smallBold">{l.title}</ThemedText>
                <ThemedText type="caption" themeColor="textSecondary">
                  {l.subject}
                </ThemedText>
              </View>
            </Card>
          ))}
        </Section>
      )}

      {data.tips.length > 0 && (
        <Section title="Try at home">
          {data.tips.map((tip, i) => (
            <Card key={i} tone="warningSoft" style={styles.row}>
              <IconTile icon="lightbulb" tone="warning" size={36} />
              <ThemedText type="small" style={styles.flex}>
                {tip}
              </ThemedText>
            </Card>
          ))}
        </Section>
      )}
    </Screen>
  );
}

function Progress({ icon, tone, label, value, total }: { icon: IconName; tone: Tone; label: string; value: number; total: number }) {
  const theme = useTheme();
  const percent = total ? Math.min(100, (value / total) * 100) : 0;
  return (
    <View style={styles.row} accessible accessibilityLabel={`${label}: ${value} of ${total}`}>
      <IconTile icon={icon} tone={tone} />
      <View style={styles.flex}>
        <View style={styles.between}>
          <ThemedText type="smallBold">{label}</ThemedText>
          <ThemedText type="smallBold">
            {value}/{total}
          </ThemedText>
        </View>
        <View style={[styles.track, { backgroundColor: theme[`${tone}Soft`] }]}>
          <View style={[styles.bar, { width: `${percent}%`, backgroundColor: theme[tone] }]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  band: { borderRadius: Radius.lg, padding: Spacing.four, gap: Spacing.one },
  progress: { gap: Spacing.three },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  flex: { flex: 1, gap: Spacing.one },
  between: { flexDirection: 'row', justifyContent: 'space-between' },
  track: { height: 10, borderRadius: Radius.pill, overflow: 'hidden' },
  bar: { height: '100%', borderRadius: Radius.pill },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two, paddingTop: Spacing.two },
});
