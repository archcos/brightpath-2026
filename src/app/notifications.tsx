import { useState } from 'react';

import { NotificationList } from '@/components/notification-list';
import { useNotifications, useReadNotifications } from '@/hooks/queries';

export default function NotificationsScreen() {
  const [page, setPage] = useState(1);
  const query = useNotifications(page);
  const read = useReadNotifications();
  return (
    <NotificationList
      query={query}
      onPage={setPage}
      onRead={read.mutate}
      hasUnread={query.data?.notifications.some((n) => !n.read)}
    />
  );
}
