import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { SEX_LABEL } from '@/components/sex-field';
import { SubjectIcon } from '@/components/subject-icon';
import { ThemedText } from '@/components/themed-text';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon, type IconName, type Tone } from '@/components/ui/icon';
import { ListRow } from '@/components/ui/list-row';
import { Screen } from '@/components/ui/screen';
import { Section } from '@/components/ui/section';
import { Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useChild } from '@/context/child-context';
import { useChildProfile } from '@/hooks/queries';
import { useTheme } from '@/hooks/use-theme';
import { confirmDestructive } from '@/utils/confirm';
import { sectionName } from '@/utils/format';

export default function ProfileScreen() {
  const theme = useTheme();
  const { user: parent, children, signOut } = useAuth();
  const { child, selectChild } = useChild();
  const { data: profile } = useChildProfile();

  const confirmSignOut = async () => {
    if (await confirmDestructive('Sign out?', 'You will need your password to sign back in.', 'Sign out')) await signOut();
  };

  const menu: { icon: IconName; tone: Tone; title: string; subtitle?: string; href: Href }[] = [
    { icon: 'chart', tone: 'primary', title: 'Weekly summary', href: '/weekly' },
    { icon: 'bookmarked', tone: 'warning', title: 'Saved', href: '/saved' },
    { icon: 'child', tone: 'success', title: 'Student mode', subtitle: 'Hand the phone to your child', href: '/student' },
    { icon: 'bell', tone: 'danger', title: 'Notifications', href: '/notification-settings' },
    { icon: 'gear', tone: 'info', title: 'Settings', href: '/settings' },
  ];

  return (
    <Screen
      tab
      hero={
        <View style={styles.parent}>
          <Avatar person={parent} size={56} />
          <View style={styles.flex}>
            <ThemedText type="title" themeColor="onHero">
              {parent?.displayName}
            </ThemedText>
            <ThemedText type="small" themeColor="onHeroMuted">
              @{parent?.username}
            </ThemedText>
          </View>
          <Pressable
            onPress={() => router.push('/edit-profile')}
            accessibilityRole="button"
            accessibilityLabel="Edit my profile"
            style={({ pressed }) => [styles.edit, { backgroundColor: theme.heroSoft }, pressed && styles.pressed]}>
            <Icon name="edit" color="onHero" />
          </Pressable>
        </View>
      }>
      <Section title="My children">
        {children.map((c) => (
          <Card key={c.id} style={styles.childRow}>
            <Avatar person={c} />
            <View style={styles.flex}>
              <ThemedText type="smallBold">
                {c.fullName}
              </ThemedText>
              <ThemedText type="caption" themeColor="textSecondary">
                {sectionName(c.grade, c.section)}
              </ThemedText>
            </View>
            {c.id === child?.id ? (
              <View>
                <Badge label="Viewing" tone="primary" />
              </View>
            ) : (
              <Button small variant="secondary" label="Switch" onPress={() => selectChild(c.id)} />
            )}
          </Card>
        ))}
        <Button variant="secondary" icon="plus" label="Connect a child" onPress={() => router.push('/connect-child')} />
      </Section>

      {profile && (
        <Card>
          <ThemedText type="subtitle">{profile.firstName} at school</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {profile.school}
          </ThemedText>
          <View style={styles.facts}>
            <Fact label="Adviser" value={profile.adviser ?? '—'} />
            <Fact label="Student ID" value={profile.studentCode} />
            {profile.sex && <Fact label="Sex" value={SEX_LABEL[profile.sex]} />}
          </View>
          <View style={styles.wrap}>
            {profile.subjects.map((s) => (
              <View key={s.code} style={styles.subject}>
                <SubjectIcon subject={s} size={28} />
                <ThemedText type="caption">{s.name}</ThemedText>
              </View>
            ))}
          </View>
        </Card>
      )}

      <Card>
        {menu.map((m) => (
          <ListRow
            key={m.title}
            icon={m.icon}
            tone={m.tone}
            title={m.title}
            subtitle={m.subtitle}
            onPress={() => router.push(m.href)}
          />
        ))}
      </Card>

      <Button variant="danger" icon="signOut" label="Sign out" onPress={confirmSignOut} />
    </Screen>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.flex}>
      <ThemedText type="label" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type="smallBold">{value}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  parent: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  flex: { flex: 1, gap: Spacing.half },
  edit: { width: 44, height: 44, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
  childRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  facts: { flexDirection: 'row', gap: Spacing.three, marginVertical: Spacing.two },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', columnGap: Spacing.three, rowGap: Spacing.two },
  subject: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
});
