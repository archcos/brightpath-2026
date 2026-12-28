import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { teacherApi, type TeacherContentFilters } from '@/services/brightpath';
import type { ActivityInput, LessonInput } from '@/types/api';

const keys = {
  all: ['teacher'] as const,
  classes: ['teacher', 'classes'] as const,
  pendant: ['teacher', 'pendant'] as const,
  lessons: ['teacher', 'lessons'] as const,
  lesson: (id: number) => ['teacher', 'lesson', id] as const,
  activities: ['teacher', 'activities'] as const,
  activity: (id: number) => ['teacher', 'activity', id] as const,
  notifications: ['teacher', 'notifications'] as const,
  recordings: ['teacher', 'recordings'] as const,
  sectionOptions: ['teacher', 'section-options'] as const,
};

/** Reminders such as "your lesson summary is live", with the unread total for the bell. Polled so new ones show up. */
export const useTeacherNotifications = (page: number) =>
  useQuery({
    queryKey: [...keys.notifications, page],
    queryFn: () => teacherApi.notifications(page),
    placeholderData: keepPreviousData,
    refetchInterval: 5 * 60_000,
  });

/** Marks one notification read, or all of them without an id. */
export function useReadTeacherNotifications() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id?: number) => (id ? teacherApi.readNotification(id) : teacherApi.readAllNotifications()),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.notifications }),
  });
}

/** Recordings with no matching lesson (or that failed), waiting for the teacher to attach them. */
export const useTeacherRecordings = () =>
  useQuery({ queryKey: keys.recordings, queryFn: () => teacherApi.recordings().then((r) => r.recordings) });

export function useAttachRecording() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, lessonId }: { id: number; lessonId: number }) => teacherApi.attachRecording(id, lessonId),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }),
  });
}

// One request feeds both hooks; each picks its half.
export const useTeacherClasses = () =>
  useQuery({ queryKey: keys.classes, queryFn: teacherApi.classes, select: (r) => r.classes });

export const useSectionOptions = () => useQuery({ queryKey: keys.sectionOptions, queryFn: teacherApi.sectionOptions });

export function useAddSection() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: teacherApi.addSection, onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }) });
}

/** Classes the teacher no longer teaches (e.g. last school year): their lessons stay browsable, read-only. */
export const useTeacherPastClasses = () =>
  useQuery({ queryKey: keys.classes, queryFn: teacherApi.classes, select: (r) => r.pastClasses });

/** The pendant this teacher wears. Refreshes every minute while the dashboard is open, since its sync status changes. */
export const useTeacherPendant = () =>
  useQuery({
    queryKey: keys.pendant,
    queryFn: teacherApi.pendant,
    select: (r) => r.pendant,
    refetchInterval: 60_000,
  });

/** Whether the school admin lets this teacher make upload keys for their own pendant. */
export const useCanAddPendantKeys = () =>
  useQuery({ queryKey: keys.pendant, queryFn: teacherApi.pendant, select: (r) => r.canAddKeys });

export const useNewTeacherPendantKey = () => useMutation({ mutationFn: teacherApi.newPendantKey });

/** One page of the teacher's lessons, for the Lessons list. */
export const useTeacherLessonsPage = (filters: TeacherContentFilters) =>
  useQuery({ queryKey: [...keys.lessons, 'page', filters], queryFn: () => teacherApi.lessonsPage(filters), placeholderData: keepPreviousData });

/** Every lesson, for lesson pickers. */
export const useTeacherLessons = () =>
  useQuery({ queryKey: keys.lessons, queryFn: () => teacherApi.lessons().then((r) => r.lessons) });

export const useTeacherLesson = (id: number | null) =>
  useQuery({ queryKey: keys.lesson(id ?? 0), queryFn: () => teacherApi.lesson(id!).then((r) => r.lesson), enabled: !!id });

export const useTeacherActivities = (filters: TeacherContentFilters) =>
  useQuery({ queryKey: [...keys.activities, filters], queryFn: () => teacherApi.activities(filters), placeholderData: keepPreviousData });

export const useTeacherActivity = (id: number | null) =>
  useQuery({
    queryKey: keys.activity(id ?? 0),
    queryFn: () => teacherApi.activity(id!).then((r) => r.activity),
    enabled: !!id,
  });

export function useSaveLesson() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: LessonInput }) => teacherApi.updateLesson(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }),
  });
}

/** Archive (hide from parents) or restore. Nothing is ever deleted. */
export function useArchiveLesson() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, archived }: { id: number; archived: boolean }) => teacherApi.archiveLesson(id, archived),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }),
  });
}

export function useSaveActivity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number | null; input: ActivityInput }) =>
      id ? teacherApi.updateActivity(id, input) : teacherApi.createActivity(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }),
  });
}

/** Archive (hide from parents) or restore. Nothing is ever deleted. */
export function useArchiveActivity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, archived }: { id: number; archived: boolean }) => teacherApi.archiveActivity(id, archived),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }),
  });
}
