import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { PendantStatus } from '@/components/pendant-status';
import { StaffHeader } from '@/components/staff-header';
import { StudentCard } from '@/components/student-card';
import { ACTIVITY_ICON } from '@/components/activity-card';
import { SubjectIcon } from '@/components/subject-icon';
import { ThemedText } from '@/components/themed-text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { IconTile } from '@/components/ui/icon';
import { ListRow } from '@/components/ui/list-row';
import { Segmented } from '@/components/ui/segmented';
import { Pager } from '@/components/ui/pager';
import { EmptyState, ErrorState, Loading } from '@/components/ui/query-state';
import { Screen } from '@/components/ui/screen';
import { Section } from '@/components/ui/section';
import { Spacing } from '@/constants/theme';
import { FilterRow, Select } from '@/components/ui/select';
import {
  useAttachRecording,
  useCanAddPendantKeys,
  useNewTeacherPendantKey,
  useReadTeacherNotification,
  useTeacherActivities,
  useTeacherClasses,
  useTeacherLessons,
  useTeacherLessonsPage,
  useTeacherNotifications,
  useSectionOptions,
  useTeacherPastClasses,
  useTeacherPendant,
  useTeacherRecordings,
} from '@/hooks/teacher-queries';
import { useRoster } from '@/hooks/roster-queries';
import { useAuth } from '@/context/auth-context';
import { errorMessage } from '@/services/api';
import { classKey as keyOf, classOptions, currentSchoolYear, schoolYears } from '@/utils/classes';
import type { TeacherLesson } from '@/types/api';
import { confirmAction } from '@/utils/confirm';
import { ACTIVITY_TYPE_LABEL, formatLongDate, formatMonthDay, formatTime, plural } from '@/utils/format';
import { notificationHref } from '@/utils/notification-link';

function lessonBadge(l: TeacherLesson) {
  if (l.archived) return <Badge label="Archived" tone="warning" />;
  if (l.summaryLive) return <Badge label="Live" tone="danger" />;
  if (l.summaryStatus === 'ready') return <Badge label="Published" tone="success" />;
  return <Badge label="Draft" tone="neutral" />;
}

type Tab = 'lessons' | 'activities' | 'students';

export default function TeacherHome() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>('lessons');
  // Filters: a school year ('' = the one the teacher teaches in now) and one class in it ("sectionId:subjectId", '' = all).
  const [pickedYear, setPickedYear] = useState('');
  const [classKey, setClassKey] = useState('');
  const classes = useTeacherClasses();
  const pastClasses = useTeacherPastClasses();
  const sectionOptions = useSectionOptions();
  const canAddSection = !!sectionOptions.data?.allowed;
  // Every lesson, for the "attach a recording" picker; the Lessons list below loads page by page.
  const lessons = useTeacherLessons();
  // One page number for the list on screen; it goes back to 1 when the tab, year or class changes.
  const [page, setPage] = useState(1);
  const pendant = useTeacherPendant();
  const notifications = useTeacherNotifications();
  const recordings = useTeacherRecordings();
  const readNotification = useReadTeacherNotification();
  const attach = useAttachRecording();
  const refreshing =
    classes.isRefetching || lessons.isRefetching || pendant.isRefetching || notifications.isRefetching;
  // Classes, lessons, notifications and recordings; the paged lists are refetched with them below.
  const refreshTop = () => {
    classes.refetch();
    lessons.refetch();
    pendant.refetch();
    notifications.refetch();
    recordings.refetch();
  };
  const current = classes.data ?? [];
  const past = pastClasses.data ?? [];
  const hasClasses = current.length > 0;
  // Classes are divided by school year, not grade: a teacher may teach a lower grade next year.
  const thisYear = currentSchoolYear(current, past);
  const year = pickedYear || thisYear;
  const years = schoolYears(current, past);
  const yearClasses = current.filter((c) => c.schoolYear === year);
  const yearPast = past.filter((c) => c.schoolYear === year);
  const grades = [...new Set(yearClasses.map((c) => c.grade))].sort((a, b) => a - b);
  const yearOptions = years.map((y) => ({
    value: y,
    label: y,
    description: y === thisYear && hasClasses ? 'Now' : 'Read-only',
  }));
  const classPicker = [{ value: '', label: 'All classes' }, ...classOptions(yearClasses, yearPast)];
  // Viewing something the teacher can read but no longer change (an earlier year, or an ended class).
  const readOnlyView = classKey ? past.some((c) => keyOf(c) === classKey) : !yearClasses.length;
  const [classSection, classSubject] = classKey.split(':').map(Number);
  // The server filters to the class (or the whole school year) before paging.
  const scope = classKey ? { sectionId: classSection, subjectId: classSubject } : { schoolYear: year };
  const pageOf = (t: Tab) => (tab === t ? page : 1);
  const lessonsPage = useTeacherLessonsPage({ ...scope, page: pageOf('lessons') });
  const activities = useTeacherActivities({ ...scope, page: pageOf('activities') });
  const students = useRoster('teacher', { ...(classKey ? { sectionId: classSection } : { schoolYear: year }), page: pageOf('students') });
  const shownLessons = lessonsPage.data?.lessons ?? [];
  const shownActivities = activities.data?.activities ?? [];
  const shownStudents = students.data?.students ?? [];
  const pickYear = (y: string) => {
    setPickedYear(y);
    setClassKey(''); // classes belong to one school year
    setPage(1);
  };
  const pickClass = (key: string) => {
    setClassKey(key);
    setPage(1);
  };
  const refresh = () => {
    refreshTop();
    lessonsPage.refetch();
    activities.refetch();
    students.refetch();
  };
  // "New" buttons start on the class being viewed, when the teacher can still post to it.
  const presetClass = classKey && current.some((c) => keyOf(c) === classKey) ? classKey : undefined;
  const presetSection = presetClass?.split(':')[0];
  const unread = notifications.data?.filter((n) => !n.read) ?? [];
  const lessonOptions = (lessons.data ?? [])
    .filter((l) => !l.archived)
    .map((l) => ({ value: String(l.id), label: l.title, description: `${formatLongDate(l.startsAt)} • ${formatTime(l.startsAt)}` }));

  return (
    <Screen tab refreshing={refreshing} onRefresh={refresh} hero={<StaffHeader eyebrow={user?.school?.name} />}>

      {pendant.data ? (
        <Card>
          <PendantStatus pendant={pendant.data} heading="My pendant" />
          <PendantKeyButton code={pendant.data.code} />
        </Card>
      ) : pendant.data === null ? (
        <Card>
          <ListRow icon="mic" title="No pendant yet" subtitle="Ask your school admin for one to record lessons." />
        </Card>
      ) : null}

      {unread.map((n) => (
        <Card
          key={n.id}
          tone="warningSoft"
          onPress={() => {
            readNotification.mutate(n.id);
            const href = notificationHref(n.link);
            if (href) router.push(href);
          }}
          accessibilityLabel={`${n.title}. ${n.body}`}
          style={styles.row}>
          <IconTile icon="bell" tone="warning" />
          <View style={styles.flex}>
            <ThemedText type="smallBold">{n.title}</ThemedText>
            <ThemedText type="caption">{n.body}</ThemedText>
          </View>
        </Card>
      ))}

      {recordings.data?.map((r) => (
        <Card key={r.id} tone="primarySoft">
          <ListRow
            icon="mic"
            title={r.status === 'failed' ? 'Recording not summarized' : 'Which lesson is this recording?'}
            subtitle={`${formatMonthDay(r.startedAt)}, ${formatTime(r.startedAt)}${r.error ? ` • ${r.error}` : ''}`}
          />
          <Select
            label={r.status === 'failed' ? 'Pick its lesson to try again' : 'Lesson'}
            placeholder="Choose a lesson"
            searchPlaceholder="Search lessons"
            options={lessonOptions}
            value=""
            onChange={(lessonId) => attach.mutate({ id: r.id, lessonId: Number(lessonId) })}
          />
          {attach.error && attach.variables?.id === r.id && (
            <ThemedText type="caption" themeColor="danger">
              {errorMessage(attach.error)}
            </ThemedText>
          )}
        </Card>
      ))}

      <Section title="My classes">
        {classes.isLoading ? (
          <Loading />
        ) : classes.error ? (
          <ErrorState error={classes.error} onRetry={classes.refetch} />
        ) : !hasClasses && !past.length ? (
          <>
            <EmptyState
              icon="people"
              title="No classes yet"
              message={canAddSection ? undefined : 'Your school admin assigns them.'}
            />
            {canAddSection && <Button icon="plus" label="Add section" onPress={() => router.push('/teacher/new-section')} />}
          </>
        ) : (
          <Card>
            <ThemedText type="small" themeColor="textSecondary">
              {yearClasses.length
                ? `${plural(yearClasses.length, 'class', 'classes')} • ${grades.map((g) => `Grade ${g}`).join(', ')}`
                : year === thisYear
                  ? 'No classes this year yet'
                  : `${plural(yearPast.length, 'class', 'classes')} you taught`}
            </ThemedText>
            <FilterRow>
              {years.length > 1 && (
                <Select compact label="School year" options={yearOptions} value={year} onChange={pickYear} searchable={false} />
              )}
              <Select compact label="Class" options={classPicker} value={classKey} onChange={pickClass} searchPlaceholder="Search subject or section" />
            </FilterRow>
            {readOnlyView && (
              <Badge label="Past class • view only" />
            )}
            {canAddSection && <Button small variant="secondary" icon="plus" label="Add section" onPress={() => router.push('/teacher/new-section')} />}
          </Card>
        )}
      </Section>

      {hasClasses && (
        <View style={styles.actions}>
          {/* No "+ New Lesson": lessons are made by recording a class with the pendant. */}
          <View style={styles.flex}>
            <Button
              icon="plus"
              label="New activity"
              onPress={() => router.push({ pathname: '/teacher/activity/[id]', params: { id: 'new', ...(presetClass && { classKey: presetClass }) } })}
            />
          </View>
        </View>
      )}

      <Segmented<Tab>
        options={[
          { value: 'lessons', label: `Lessons ${lessonsPage.data?.total ?? ''}` },
          { value: 'activities', label: `Activities ${activities.data?.total ?? ''}` },
          { value: 'students', label: `Students ${students.data?.total ?? ''}` },
        ]}
        value={tab}
        onChange={(t) => {
          setTab(t);
          setPage(1);
        }}
      />

      {tab === 'students' ? (
        <View style={styles.list}>
          {hasClasses && (
            <View style={styles.actions}>
              <View style={styles.flex}>
                <Button
                  icon="plus"
                  label="Add student"
                  onPress={() => router.push({ pathname: '/teacher/new-student', params: presetSection ? { sectionId: presetSection } : {} })}
                />
              </View>
              <View style={styles.flex}>
                <Button
                  variant="secondary"
                  label="Excel & codes"
                  onPress={() => router.push({ pathname: '/teacher/student-files', params: presetSection ? { sectionId: presetSection } : {} })}
                />
              </View>
            </View>
          )}
          {readOnlyView ? (
            <EmptyState
              icon="people"
              title="Not your class anymore"
              message="Their current teacher looks after these students."
            />
          ) : students.isLoading ? (
            <Loading />
          ) : students.error ? (
            <ErrorState error={students.error} onRetry={students.refetch} />
          ) : !shownStudents.length ? (
            <EmptyState icon="people" title="No students yet" />
          ) : (
            shownStudents.map((st) => (
              <StudentCard
                key={st.id}
                student={st}
                onPress={() => router.push({ pathname: '/teacher/student/[id]', params: { id: String(st.id) } })}
              />
            ))
          )}
          {!readOnlyView && <Pager data={students.data} onChange={setPage} />}
        </View>
      ) : tab === 'lessons' ? (
        <View style={styles.list}>
          {lessonsPage.isLoading ? (
            <Loading />
          ) : lessonsPage.error ? (
            <ErrorState error={lessonsPage.error} onRetry={lessonsPage.refetch} />
          ) : !shownLessons.length ? (
            <EmptyState
              icon="mic"
              title="No lessons yet"
              message="Record a class with your pendant to add one."
            />
          ) : (
            shownLessons.map((l) => (
              <Card
                key={l.id}
                onPress={() => router.push({ pathname: '/teacher/lesson/[id]', params: { id: String(l.id) } })}
                accessibilityLabel={`Open ${l.subject.name} lesson ${l.title}`}
                style={styles.row}>
                <SubjectIcon subject={l.subject} />
                <View style={styles.flex}>
                  <ThemedText type="smallBold">{l.title}</ThemedText>
                  <ThemedText type="caption" themeColor="textSecondary">
                    {l.section} • {formatMonthDay(l.startsAt)}, {formatTime(l.startsAt)}
                  </ThemedText>
                  {lessonBadge(l)}
                </View>
              </Card>
            ))
          )}
          <Pager data={lessonsPage.data} onChange={setPage} />
        </View>
      ) : (
        <View style={styles.list}>
          {activities.isLoading ? (
            <Loading />
          ) : activities.error ? (
            <ErrorState error={activities.error} onRetry={activities.refetch} />
          ) : !shownActivities.length ? (
            <EmptyState icon="activities" title="No activities yet" />
          ) : (
            shownActivities.map((a) => (
              <Card
                key={a.id}
                onPress={() => router.push({ pathname: '/teacher/activity/[id]', params: { id: String(a.id) } })}
                accessibilityLabel={`Open ${a.subject.name} ${ACTIVITY_TYPE_LABEL[a.type]} ${a.title}`}
                style={styles.row}>
                <IconTile icon={ACTIVITY_ICON[a.type]} background={a.subject.color} />
                <View style={styles.flex}>
                  <ThemedText type="smallBold">{a.title}</ThemedText>
                  <ThemedText type="caption" themeColor="textSecondary">
                    {a.section} • Due {formatMonthDay(a.dueOn)}
                  </ThemedText>
                  {a.archived && <Badge label="Archived" tone="warning" />}
                </View>
              </Card>
            ))
          )}
          <Pager data={activities.data} onChange={setPage} />
        </View>
      )}
    </Screen>
  );
}

/** Lets the teacher make an upload key for their own pendant, when their school admin allows it. */
function PendantKeyButton({ code }: { code: string }) {
  const { data: allowed } = useCanAddPendantKeys();
  const newKey = useNewTeacherPendantKey();
  // The server returns a key only once; it's kept here until the teacher taps Done.
  const [shownKey, setShownKey] = useState<string>();
  if (!allowed) return null;

  const make = async () => {
    const ok = await confirmAction(
      `New upload key for ${code}?`,
      'The key locks to the first device that uploads with it. Older keys keep working until your school admin revokes them.',
      'New key',
    );
    if (ok) setShownKey((await newKey.mutateAsync().catch(() => undefined))?.deviceKey);
  };

  return shownKey ? (
    <>
      <ThemedText type="code" selectable>
        {shownKey}
      </ThemedText>
      <ThemedText type="caption">
        Copy it into the pendant now. It won&apos;t be shown again.
      </ThemedText>
      <Button small variant="secondary" label="Done" onPress={() => setShownKey(undefined)} />
    </>
  ) : (
    <>
      {newKey.error && (
        <ThemedText type="caption" themeColor="danger">
          {errorMessage(newKey.error)}
        </ThemedText>
      )}
      <Button small variant="secondary" label="New upload key" onPress={make} loading={newKey.isPending} />
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: Spacing.half },
  actions: { flexDirection: 'row', gap: Spacing.two },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  list: { gap: Spacing.three },
});
