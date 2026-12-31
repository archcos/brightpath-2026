import { router } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { isNameComplete, NameFields, toPersonName, type NameInput } from '@/components/name-fields';
import { SEX_LABEL, SexField } from '@/components/sex-field';
import { ThemedText } from '@/components/themed-text';
import { Avatar, type AvatarPerson } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon, IconTile, type IconName } from '@/components/ui/icon';
import { Screen } from '@/components/ui/screen';
import { Section } from '@/components/ui/section';
import { AvatarColors, Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useUpdateProfile } from '@/hooks/queries';
import { useTheme } from '@/hooks/use-theme';
import { errorMessage } from '@/services/api';
import type { AvatarColor, Sex, User } from '@/types/api';
import { ROLE_LABEL } from '@/utils/roles';

const COLORS: (AvatarColor | null)[] = [null, ...(Object.keys(AvatarColors) as AvatarColor[])];

/** The signed-in person's own profile. Teachers can only look until their school admin or a super admin allows changes. */
export default function EditProfileScreen() {
  const { user, refresh } = useAuth();
  const locked = !!user && !user.canEditProfile;

  // Their admin may have just allowed it.
  useEffect(() => {
    if (locked) refresh().catch(() => {});
  }, [locked, refresh]);

  if (!user) return null;
  return locked ? <LockedProfile user={user} /> : <ProfileForm user={user} />;
}

function LockedProfile({ user }: { user: User }) {
  return (
    <Screen>
      <Who person={user} name={user.displayName} user={user} />
      <Card tone="warningSoft" style={styles.row}>
        <IconTile icon="lock" tone="warning" size={38} />
        <View style={styles.flex}>
          <ThemedText type="smallBold">Your profile is locked</ThemedText>
          <ThemedText type="caption">Ask your school admin if something needs changing.</ThemedText>
        </View>
      </Card>
      <Section title="Details">
        <Card>
          <Fact icon="person" label="Name" value={user.displayName} />
          {user.sex && <Fact icon="people" label="Sex" value={SEX_LABEL[user.sex]} />}
          <AccountFacts user={user} />
        </Card>
      </Section>
    </Screen>
  );
}

function ProfileForm({ user }: { user: User }) {
  const theme = useTheme();
  const save = useUpdateProfile();
  const [name, setName] = useState<NameInput>({
    firstName: user.firstName,
    middleName: user.middleName ?? '',
    lastName: user.lastName,
    suffix: user.suffix ?? '',
  });
  const [sex, setSex] = useState<Sex | ''>(user.sex ?? '');
  const [avatarColor, setAvatarColor] = useState(user.avatarColor);

  const submit = () =>
    save.mutate(
      { ...toPersonName(name), sex: sex || null, avatarColor },
      { onSuccess: () => (router.canGoBack() ? router.back() : router.replace('/settings')) },
    );

  return (
    <Screen>
      <Who person={{ ...name, avatarColor }} name={`${name.firstName} ${name.lastName}`.trim()} user={user}>
        <View style={styles.colors} accessibilityRole="radiogroup" accessibilityLabel="Avatar color">
          {COLORS.map((c) => {
            const selected = c === avatarColor;
            return (
              <Pressable
                key={c ?? 'default'}
                onPress={() => setAvatarColor(c)}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={c ?? 'default'}
                style={[styles.ring, { borderColor: selected ? theme.primary : 'transparent' }]}>
                <View style={[styles.swatch, { backgroundColor: c ? AvatarColors[c] : theme.primarySoft }]}>
                  {selected && <Icon name="check" size={18} color={c ? 'onHero' : 'primary'} />}
                </View>
              </Pressable>
            );
          })}
        </View>
      </Who>

      <Card>
        <NameFields value={name} onChange={setName} own />
        <SexField value={sex} onChange={setSex} />
      </Card>

      {save.error && (
        <ThemedText type="small" themeColor="danger" accessibilityLiveRegion="polite">
          {errorMessage(save.error)}
        </ThemedText>
      )}
      <Button label="Save changes" onPress={submit} loading={save.isPending} disabled={!isNameComplete(name)} />

      <Section title="Account">
        <Card>
          <AccountFacts user={user} />
        </Card>
      </Section>
    </Screen>
  );
}

/** Avatar, name and role, centered at the top. */
function Who({ person, name, user, children }: { person: AvatarPerson; name: string; user: User; children?: ReactNode }) {
  return (
    <Card style={styles.who}>
      <Avatar person={person} size={88} />
      <View style={styles.center}>
        <ThemedText type="heading" style={styles.centerText}>
          {name}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {ROLE_LABEL[user.role]}
        </ThemedText>
      </View>
      {children}
    </Card>
  );
}

function AccountFacts({ user }: { user: User }) {
  return (
    <>
      <Fact icon="mail" label="Email" value={user.email} />
      <Fact icon="key" label="Username" value={`@${user.username}`} />
      {user.school && <Fact icon="school" label="School" value={user.school.name} />}
    </>
  );
}

function Fact({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <View style={styles.row}>
      <IconTile icon={icon} size={38} />
      <View style={styles.flex}>
        <ThemedText type="caption" themeColor="textSecondary">
          {label}
        </ThemedText>
        <ThemedText type="smallBold" selectable>
          {value}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  who: { alignItems: 'center', gap: Spacing.three, paddingVertical: Spacing.four },
  center: { alignItems: 'center', gap: Spacing.half },
  centerText: { textAlign: 'center' },
  colors: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: Spacing.one },
  // 44 px across, so each color is easy to tap.
  ring: { width: 44, height: 44, borderRadius: Radius.pill, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  swatch: { width: 34, height: 34, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, minHeight: 48 },
  flex: { flex: 1, gap: Spacing.half },
});
