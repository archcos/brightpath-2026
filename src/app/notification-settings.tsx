import { Switch } from 'react-native';

import { NOTIFICATION_ICON } from '@/components/notification-icon';
import { Card } from '@/components/ui/card';
import { ListRow } from '@/components/ui/list-row';
import { ErrorState, Loading } from '@/components/ui/query-state';
import { Screen } from '@/components/ui/screen';
import { useNotificationPreferences, useSetNotificationPreference } from '@/hooks/queries';
import { useTheme } from '@/hooks/use-theme';
import type { NotificationType } from '@/types/api';

const OPTIONS: { type: NotificationType; title: string }[] = [
  { type: 'lesson_summary', title: 'New lesson summary' },
  { type: 'new_assignment', title: 'New assignment' },
  { type: 'due_tomorrow', title: 'Due tomorrow' },
  { type: 'overdue', title: 'Overdue' },
  { type: 'quiz_reminder', title: 'Quiz reminder' },
  { type: 'exam_reminder', title: 'Exam reminder' },
  { type: 'school_event', title: 'School events' },
  { type: 'assignment_completed', title: 'Assignment completed' },
  { type: 'weekly_summary', title: 'Weekly summary (Sundays)' },
];

export default function NotificationSettingsScreen() {
  const theme = useTheme();
  const { data, isLoading, error, refetch } = useNotificationPreferences();
  const update = useSetNotificationPreference();

  return (
    <Screen>
      {isLoading ? (
        <Loading />
      ) : error || !data ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : (
        <Card>
          {OPTIONS.map((o) => (
            <ListRow
              key={o.type}
              title={o.title}
              {...NOTIFICATION_ICON[o.type]}
              right={
                <Switch
                  value={data[o.type]}
                  onValueChange={(v) => update.mutate({ [o.type]: v })}
                  trackColor={{ true: theme.primary }}
                  accessibilityLabel={o.title}
                />
              }
            />
          ))}
        </Card>
      )}
    </Screen>
  );
}
