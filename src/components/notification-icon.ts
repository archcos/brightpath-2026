import type { IconName, Tone } from '@/components/ui/icon';
import type { NotificationType } from '@/types/api';

export const NOTIFICATION_ICON: Record<NotificationType, { icon: IconName; tone: Tone }> = {
  lesson_summary: { icon: 'book', tone: 'primary' },
  new_assignment: { icon: 'assignment', tone: 'info' },
  due_tomorrow: { icon: 'clock', tone: 'warning' },
  overdue: { icon: 'warning', tone: 'danger' },
  quiz_reminder: { icon: 'quiz', tone: 'info' },
  exam_reminder: { icon: 'exam', tone: 'info' },
  school_event: { icon: 'party', tone: 'warning' },
  assignment_completed: { icon: 'check', tone: 'success' },
  weekly_summary: { icon: 'chart', tone: 'primary' },
};
