import { useState } from 'react';

import { NotificationList } from '@/components/notification-list';
import { useReadTeacherNotifications, useTeacherNotifications } from '@/hooks/teacher-queries';

export default function TeacherNotificationsScreen() {
  const [page, setPage] = useState(1);
  const query = useTeacherNotifications(page);
  const read = useReadTeacherNotifications();
  return <NotificationList query={query} onPage={setPage} onRead={read.mutate} hasUnread={!!query.data?.unread} />;
}
