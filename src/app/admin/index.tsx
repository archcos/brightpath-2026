import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, StyleSheet, Switch, View } from 'react-native';

import { PendantKeys } from '@/components/pendant-keys';
import { PendantStatus } from '@/components/pendant-status';
import { StaffHeader } from '@/components/staff-header';
import { StudentCard } from '@/components/student-card';
import { ThemedText } from '@/components/themed-text';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ListRow } from '@/components/ui/list-row';
import { Pager } from '@/components/ui/pager';
import { Segmented } from '@/components/ui/segmented';
import { EmptyState, ErrorState, Loading } from '@/components/ui/query-state';
import { Screen } from '@/components/ui/screen';
import { SearchField } from '@/components/ui/search-field';
import { FilterRow, Select } from '@/components/ui/select';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useTheme } from '@/hooks/use-theme';
import {
  useAdminUsers,
  useAssignPendant,
  useCreateSection,
  useNewPendantKey,
  usePendantsPage,
  useRegisterPendant,
  useSchoolSettings,
  useSections,
  useSectionsPage,
  useStudents,
  useTakeBackPendant,
  useTeacherOptions,
  useUpdateSchoolSettings,
  useUpdateSection,
  useUpdateStudent,
} from '@/hooks/admin-queries';
import type { AdminStudent, Pendant, Permissions } from '@/types/api';
import { confirmDestructive } from '@/utils/confirm';
import { plural, sectionName } from '@/utils/format';
import { currentSchoolYear, ROLE_LABEL, STATUS_LABEL, STATUS_TONE } from '@/utils/roles';

type Tab = 'users' | 'students' | 'sections' | 'pendants';
type UserFilter = 'pending' | 'all' | 'teacher' | 'parent' | 'admin';

const NO_PERMISSIONS: Permissions = {
  manage_teachers: false,
  manage_parents: false,
  manage_students: false,
  manage_sections: false,
};

export default function AdminHome() {
  const { user, permissions, managedSchool } = useAuth();
  const perms = permissions ?? NO_PERMISSIONS;
  const [tab, setTab] = useState<Tab>('users');

  return (
    <Screen tab hero={<StaffHeader eyebrow={(managedSchool ?? user?.school)?.name ?? 'School admin'} />}>
      {user?.role === 'super_admin' && (
        <Button
          small
          variant="ghost"
          label="← Back to all schools"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/super'))}
        />
      )}
      <Segmented<Tab>
        options={[
          { value: 'users', label: 'Users' },
          { value: 'students', label: 'Students' },
          { value: 'sections', label: 'Sections' },
          { value: 'pendants', label: 'Pendants' },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === 'users' ? (
        <UsersTab perms={perms} />
      ) : tab === 'students' ? (
        <StudentsTab perms={perms} />
      ) : tab === 'sections' ? (
        <SectionsTab perms={perms} />
      ) : (
        <PendantsTab perms={perms} />
      )}
    </Screen>
  );
}

function ReadOnlyNote({ what }: { what: string }) {
  return (
    <ThemedText type="caption" themeColor="textSecondary">
      View only: you don&apos;t have permission to change {what}.
    </ThemedText>
  );
}

function UsersTab({ perms }: { perms: Permissions }) {
  const [filter, setFilter] = useState<UserFilter>('pending');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const search = useDebouncedValue(q.trim());
  const { data, isLoading, error, refetch } = useAdminUsers({
    status: filter === 'pending' ? 'pending' : undefined,
    role: filter === 'pending' || filter === 'all' ? undefined : filter,
    q: search || undefined,
    page,
  });
  const canCreate = perms.manage_teachers || perms.manage_parents;

  return (
    <View style={styles.gap}>
      {canCreate && <Button icon="plus" label="New teacher or parent" onPress={() => router.push('/admin/new-user')} />}
      <Select<UserFilter>
        label="Show"
        options={[
          { value: 'pending', label: 'Waiting for approval' },
          { value: 'all', label: 'All users' },
          { value: 'teacher', label: 'Teachers' },
          { value: 'parent', label: 'Parents' },
          { value: 'admin', label: 'School admins' },
        ]}
        value={filter}
        onChange={(v) => {
          setFilter(v);
          setPage(1);
        }}
      />
      <SearchField
        placeholder="Name, username or email"
        value={q}
        onChangeText={(v) => {
          setQ(v);
          setPage(1);
        }}
      />
      {isLoading ? (
        <Loading />
      ) : error || !data ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.users.length === 0 ? (
        <EmptyState icon="people" title={filter === 'pending' ? 'No one is waiting' : 'No users found'} />
      ) : (
        data.users.map((u) => (
          <Card
            key={u.id}
            style={styles.row}
            onPress={() => router.push({ pathname: '/admin/user/[id]', params: { id: String(u.id) } })}
            accessibilityLabel={`${u.displayName}, ${ROLE_LABEL[u.role]}, ${u.status}`}>
            <Avatar emoji={u.avatar} />
            <View style={styles.flex}>
              <ThemedText type="smallBold">{u.displayName}</ThemedText>
              <ThemedText type="caption" themeColor="textSecondary">
                @{u.username}
              </ThemedText>
            </View>
            <View style={styles.badges}>
              <Badge label={ROLE_LABEL[u.role]} tone="primary" />
              <Badge label={STATUS_LABEL[u.status]} tone={STATUS_TONE[u.status]} />
            </View>
          </Card>
        ))
      )}
      <Pager data={data} onChange={setPage} />
      <ThemedText type="caption" themeColor="textSecondary">
        Parents appear after they connect a child.
      </ThemedText>
    </View>
  );
}

function StudentsTab({ perms }: { perms: Permissions }) {
  const sections = useSections();
  const update = useUpdateStudent();
  const [sectionId, setSectionId] = useState('all');
  const [status, setStatus] = useState<AdminStudent['status']>('active');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const search = useDebouncedValue(q.trim());
  const { data, isLoading, error, refetch } = useStudents({
    sectionId: sectionId === 'all' ? undefined : Number(sectionId),
    status,
    q: search || undefined,
    page,
  });

  const toggle = async (s: AdminStudent) => {
    const deactivate = s.status === 'active';
    if (deactivate && !(await confirmDestructive('Mark student inactive?', `${s.firstName} will be hidden from class lists and notifications. You can reactivate them later.`, 'Mark inactive'))) {
      return;
    }
    update.mutate({ id: s.id, patch: { status: deactivate ? 'inactive' : 'active' } });
  };

  return (
    <View style={styles.gap}>
      {perms.manage_students ? (
        <>
          <Button
            icon="plus"
            label="New student"
            // Start on the section being viewed; the form still lets the admin pick another.
            onPress={() => router.push({ pathname: '/admin/new-student', params: sectionId === 'all' ? {} : { sectionId } })}
          />
          <Button
            variant="secondary"
            label="Excel import & codes"
            onPress={() => router.push({ pathname: '/admin/student-files', params: sectionId === 'all' ? {} : { sectionId } })}
          />
        </>
      ) : (
        <ReadOnlyNote what="students" />
      )}
      <FilterRow>
        <Select
          compact
          label="Section"
          searchPlaceholder="Search grade, section or year"
          options={[
            { value: 'all', label: 'All sections' },
            ...(sections.data ?? [])
              .filter((s) => s.status === 'active')
              .map((s) => ({ value: String(s.id), label: sectionName(s.grade, s.name), description: s.schoolYear })),
          ]}
          value={sectionId}
          onChange={(v) => {
            setSectionId(v);
            setPage(1);
          }}
        />
        <Select<AdminStudent['status']>
          compact
          label="Status"
          options={[
            { value: 'active', label: 'Active' },
            { value: 'inactive', label: 'Inactive' },
          ]}
          value={status}
          onChange={(v) => {
            setStatus(v);
            setPage(1);
          }}
        />
      </FilterRow>
      <SearchField
        placeholder="Student name or ID"
        value={q}
        onChangeText={(v) => {
          setQ(v);
          setPage(1);
        }}
      />
      {update.error && (
        <ThemedText type="caption" themeColor="danger">
          {update.error.message}
        </ThemedText>
      )}
      {isLoading ? (
        <Loading />
      ) : error || !data ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.students.length === 0 ? (
        <EmptyState icon="people" title={search ? 'No students found' : status === 'active' ? 'No active students' : 'No inactive students'} />
      ) : (
        data.students.map((s) => (
          <StudentCard key={s.id} student={s} onPress={() => router.push({ pathname: '/admin/student/[id]', params: { id: String(s.id) } })}>
            {perms.manage_students && (
              <Button
                small
                variant={s.status === 'active' ? 'ghost' : 'secondary'}
                label={s.status === 'active' ? 'Mark inactive' : 'Reactivate'}
                onPress={() => toggle(s)}
                loading={update.isPending && update.variables?.id === s.id}
              />
            )}
          </StudentCard>
        ))
      )}
      <Pager data={data} onChange={setPage} />
    </View>
  );
}

function SectionsTab({ perms }: { perms: Permissions }) {
  const [page, setPage] = useState(1);
  const { data: paged, isLoading, error, refetch } = useSectionsPage(page);
  const data = paged?.sections;
  const create = useCreateSection();
  const update = useUpdateSection();
  const settings = useSchoolSettings();
  const updateSettings = useUpdateSchoolSettings();
  const theme = useTheme();
  const [grade, setGrade] = useState('');
  const [name, setName] = useState('');
  const [schoolYear, setSchoolYear] = useState(currentSchoolYear());

  const add = async () => {
    try {
      await create.mutateAsync({ grade: Number(grade), name: name.trim(), schoolYear: schoolYear.trim() });
      setGrade('');
      setName('');
    } catch {
      // Shown below via create.error.
    }
  };

  const toggle = async (id: number, archived: boolean, label: string) => {
    if (!archived && !(await confirmDestructive('Archive section?', `${label} will be hidden from new classes. Its lessons and students are kept.`, 'Archive'))) {
      return;
    }
    update.mutate({ id, patch: { status: archived ? 'active' : 'archived' } });
  };

  // Group by school year, newest first.
  const years = [...new Set((data ?? []).map((s) => s.schoolYear))].sort().reverse();

  return (
    <View style={styles.gap}>
      {!perms.manage_sections && <ReadOnlyNote what="sections" />}
      <Card>
        <ListRow
          icon="people"
          title="Teachers can add sections"
          right={
            <Switch
              value={!!settings.data?.teachersAddSections}
              onValueChange={(on) => updateSettings.mutate({ teachersAddSections: on })}
              disabled={!perms.manage_sections || !settings.data || updateSettings.isPending}
              trackColor={{ true: theme.primary }}
              accessibilityLabel="Teachers can add their own sections"
            />
          }
        />
        {updateSettings.error && (
          <ThemedText type="caption" themeColor="danger">
            {updateSettings.error.message}
          </ThemedText>
        )}
      </Card>
      {update.error && (
        <ThemedText type="caption" themeColor="danger">
          {update.error.message}
        </ThemedText>
      )}
      {isLoading ? (
        <Loading />
      ) : error || !data ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : years.length === 0 ? (
        <EmptyState
          icon="school"
          title="No sections yet"
          message={perms.manage_sections ? 'Add your first one below.' : undefined}
        />
      ) : (
        years.map((year) => (
          <View key={year} style={styles.gap}>
            <ThemedText type="subtitle">School year {year}</ThemedText>
            {data
              .filter((s) => s.schoolYear === year)
              .map((s) => {
                const label = sectionName(s.grade, s.name);
                const archived = s.status === 'archived';
                return (
                  <Card key={s.id} style={styles.row}>
                    <View style={styles.flex}>
                      <ThemedText type="smallBold">{label}</ThemedText>
                      <ThemedText type="caption" themeColor="textSecondary">
                        {s.adviser ?? 'No adviser'} • {plural(s.students, 'student')}
                      </ThemedText>
                    </View>
                    <View style={styles.badges}>
                      <Badge label={archived ? 'Archived' : 'Active'} tone={archived ? 'neutral' : 'success'} />
                      {perms.manage_sections && (
                        <Button
                          small
                          variant="ghost"
                          label={archived ? 'Restore' : 'Archive'}
                          onPress={() => toggle(s.id, archived, label)}
                        />
                      )}
                    </View>
                  </Card>
                );
              })}
          </View>
        ))
      )}
      <Pager data={paged} onChange={setPage} />
      {perms.manage_sections && (
        <Card>
          <ThemedText type="subtitle">Add section</ThemedText>
          <View style={styles.formRow}>
            <View style={styles.gradeField}>
              <TextField label="Grade" keyboardType="number-pad" value={grade} onChangeText={setGrade} maxLength={2} />
            </View>
            <View style={styles.flex}>
              <TextField label="Section name" value={name} onChangeText={setName} maxLength={80} />
            </View>
          </View>
          <TextField label="School year" placeholder="2026-2027" value={schoolYear} onChangeText={setSchoolYear} maxLength={9} />
          {create.error && (
            <ThemedText type="caption" themeColor="danger">
              {create.error.message}
            </ThemedText>
          )}
          <Button
            label="Add section"
            onPress={add}
            loading={create.isPending}
            disabled={!grade || !name.trim() || !/^\d{4}-\d{4}$/.test(schoolYear.trim())}
          />
        </Card>
      )}
    </View>
  );
}

/** The school's recording pendants: who wears each one, its status, and registering new ones. */
function PendantsTab({ perms }: { perms: Permissions }) {
  const [page, setPage] = useState(1);
  const { data: paged, isLoading, error, refetch } = usePendantsPage(page);
  const data = paged?.pendants;
  const register = useRegisterPendant();
  const takeBack = useTakeBackPendant();
  const newKey = useNewPendantKey();
  const assign = useAssignPendant();
  const teachers = useTeacherOptions();
  const settings = useSchoolSettings();
  const updateSettings = useUpdateSchoolSettings();
  const theme = useTheme();
  const [code, setCode] = useState('');
  // The server returns a device key only once; it's kept here until the admin leaves the tab.
  const [shownKey, setShownKey] = useState<{ code: string; key: string }>();
  // Which pendant's key list is open.
  const [keysOf, setKeysOf] = useState<number | null>(null);
  const canManage = perms.manage_teachers;

  const add = async () => {
    try {
      const { pendant } = await register.mutateAsync(code.trim().toUpperCase());
      setShownKey({ code: pendant.code, key: pendant.deviceKey });
      setCode('');
    } catch {
      // Shown below via register.error.
    }
  };

  const confirmNewKey = async (p: Pendant) => {
    const ok = await confirmDestructive(
      `New upload key for ${p.code}?`,
      'The key locks to the first device that uploads with it. Older keys keep working until you revoke them.',
      'New key',
    );
    if (!ok) return;
    try {
      const { deviceKey } = await newKey.mutateAsync(p.id);
      setShownKey({ code: p.code, key: deviceKey });
      setKeysOf(p.id);
    } catch {
      // Shown above via newKey.error.
    }
  };

  const give = async (p: Pendant, userId: string) => {
    const teacher = teachers.data?.find((t) => String(t.id) === userId);
    if (
      teacher?.pendant &&
      !(await confirmDestructive(
        `Give ${p.code} to ${teacher.name}?`,
        `They wear ${teacher.pendant} now. It goes back to the pool and they get ${p.code}.`,
        'Swap',
      ))
    ) {
      return;
    }
    assign.mutate({ userId: Number(userId), pendantId: p.id });
  };

  const confirmTakeBack = async (p: Pendant) => {
    if (
      await confirmDestructive(
        `Take back ${p.code}?`,
        `${p.teacher?.name ?? 'The teacher'} will no longer have a pendant until you give them one again.`,
        'Take back',
      )
    ) {
      takeBack.mutate(p.id);
    }
  };

  return (
    <View style={styles.gap}>
      {!canManage && <ReadOnlyNote what="pendants" />}
      <Card>
        <ListRow
          icon="key"
          title="Teachers can make pendant keys"
          subtitle="You can revoke any key."
          right={
            <Switch
              value={!!settings.data?.teachersAddKeys}
              onValueChange={(on) => updateSettings.mutate({ teachersAddKeys: on })}
              disabled={!canManage || !settings.data || updateSettings.isPending}
              trackColor={{ true: theme.primary }}
              accessibilityLabel="Teachers can make their own pendant keys"
            />
          }
        />
        {updateSettings.error && (
          <ThemedText type="caption" themeColor="danger">
            {updateSettings.error.message}
          </ThemedText>
        )}
      </Card>
      {(takeBack.error || newKey.error || assign.error) && (
        <ThemedText type="caption" themeColor="danger">
          {(takeBack.error ?? newKey.error ?? assign.error)!.message}
        </ThemedText>
      )}
      {shownKey && (
        <Card tone="warningSoft">
          <ThemedText type="smallBold">Upload key for {shownKey.code}</ThemedText>
          <ThemedText type="small" selectable style={styles.key}>
            {shownKey.key}
          </ThemedText>
          <ThemedText type="caption">
            Copy it into the pendant now. It won&apos;t be shown again.
          </ThemedText>
          <Button small variant="secondary" label="Done" onPress={() => setShownKey(undefined)} />
        </Card>
      )}
      {isLoading ? (
        <Loading />
      ) : error || !data ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.length === 0 ? (
        <EmptyState icon="mic" title="No pendants yet" message={canManage ? 'Register your first one below.' : undefined} />
      ) : (
        <>
          <ThemedText type="caption" themeColor="textSecondary">
            {plural(paged!.total, 'pendant')}
          </ThemedText>
          {data.map((p) => (
            <Card key={p.id}>
              <PendantStatus pendant={p} />
              <View>
                <ThemedText type="smallBold">{p.teacher ? p.teacher.name : 'Available'}</ThemedText>
                <ThemedText type="caption" themeColor="textSecondary">
                  {p.connection} • {p.firmware}
                </ThemedText>
              </View>
              <View style={styles.actions}>
                {p.teacher?.userId && (
                  <Button
                    small
                    variant="secondary"
                    label="Teacher"
                    onPress={() => router.push({ pathname: '/admin/user/[id]', params: { id: String(p.teacher!.userId) } })}
                  />
                )}
                {canManage && (
                  <Button
                    small
                    variant="ghost"
                    label="New key"
                    onPress={() => confirmNewKey(p)}
                    loading={newKey.isPending && newKey.variables === p.id}
                  />
                )}
                {p.teacher && canManage && (
                  <Button
                    small
                    variant="ghost"
                    label="Take back"
                    onPress={() => confirmTakeBack(p)}
                    loading={takeBack.isPending && takeBack.variables === p.id}
                  />
                )}
              </View>
              {!p.teacher && canManage && (
                <Select
                  label="Give to a teacher"
                  placeholder={teachers.isLoading ? 'Loading teachers…' : 'Choose a teacher'}
                  searchPlaceholder="Search teachers"
                  emptyText="No active teachers yet"
                  options={(teachers.data ?? []).map((t) => ({
                    value: String(t.id),
                    label: t.name,
                    description: t.pendant ? `Wears ${t.pendant}` : 'No pendant yet',
                  }))}
                  value=""
                  onChange={(userId) => give(p, userId)}
                  disabled={assign.isPending}
                />
              )}
              <Button
                small
                variant="secondary"
                label={keysOf === p.id ? 'Hide upload keys' : 'Upload keys'}
                onPress={() => setKeysOf((id) => (id === p.id ? null : p.id))}
              />
              {keysOf === p.id && <PendantKeys pendantId={p.id} pendantCode={p.code} canManage={canManage} />}
            </Card>
          ))}
          <Pager data={paged} onChange={setPage} />
        </>
      )}
      {canManage && (
        <Card>
          <ThemedText type="subtitle">Register a pendant</ThemedText>
          <TextField
            label="Pendant code"
            placeholder="Printed on the device, e.g. TP-004"
            value={code}
            onChangeText={setCode}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={20}
          />
          {register.error && (
            <ThemedText type="caption" themeColor="danger">
              {register.error.message}
            </ThemedText>
          )}
          <Button label="Register pendant" onPress={add} loading={register.isPending} disabled={code.trim().length < 3} />
        </Card>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  gap: { gap: Spacing.three },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  flex: { flex: 1, gap: Spacing.half },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: Spacing.two },
  badges: { gap: Spacing.one, alignItems: 'flex-end' },
  formRow: { flexDirection: 'row', gap: Spacing.two },
  gradeField: { width: 90 },
  key: { fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }) },
});
