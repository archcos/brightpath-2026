import { useMutation } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Linking, Platform, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { IconName } from '@/components/ui/icon';
import { ListRow } from '@/components/ui/list-row';
import { Screen } from '@/components/ui/screen';
import { Section } from '@/components/ui/section';
import { Segmented } from '@/components/ui/segmented';
import { Switch } from '@/components/ui/switch';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useSettings, type Settings } from '@/context/settings-context';
import { errorMessage } from '@/services/api';
import { meApi } from '@/services/brightpath';
import { confirmDestructive } from '@/utils/confirm';
import { ROLE_LABEL } from '@/utils/roles';

export default function SettingsScreen() {
  const { user, signOut } = useAuth();
  const { settings, update, reset } = useSettings();
  const signOutOthers = useMutation({ mutationFn: meApi.signOutOthers });
  const isParent = user?.role === 'parent';
  // Browsers have no notification settings page to open.
  const isPhone = Platform.OS !== 'web';

  const confirmReset = async () => {
    if (await confirmDestructive('Reset settings?', 'Theme and accessibility options return to their defaults.', 'Reset')) {
      reset();
    }
  };

  const confirmSignOutOthers = async () => {
    if (await confirmDestructive('Sign out other devices?', 'You stay signed in here.', 'Sign out')) signOutOthers.mutate();
  };

  const confirmSignOut = async () => {
    if (await confirmDestructive('Sign out?', 'You will need your password to sign back in.', 'Sign out')) await signOut();
  };

  return (
    <Screen>
      {user && (
        <Card>
          <ListRow
            person={user}
            title={user.displayName}
            subtitle={`${ROLE_LABEL[user.role]}${user.school ? ` • ${user.school.name}` : ''}\n${user.email}`}
            right={<ThemedText type="link">{user.canEditProfile ? 'Edit' : 'View'}</ThemedText>}
            onPress={() => router.push('/edit-profile')}
          />
        </Card>
      )}

      <Section title="Security">
        <Card>
          <ListRow icon="lock" title="Change password" onPress={() => router.push('/change-password')} />
          <ListRow
            icon="devices"
            title="Sign out other devices"
            subtitle={signOutOthers.isSuccess ? 'Done. Only this device is signed in.' : undefined}
            onPress={confirmSignOutOthers}
          />
          {signOutOthers.error && (
            <ThemedText type="caption" themeColor="danger">
              {errorMessage(signOutOthers.error)}
            </ThemedText>
          )}
          <ListRow
            icon="person"
            title="Delete my account"
            subtitle="Opens the request form on our website"
            onPress={() => Linking.openURL('https://brightpath-solutions.online/delete-account')}
          />
        </Card>
      </Section>

      {(isParent || isPhone) && (
        <Section title="Notifications">
          <Card>
            {isParent && (
              <ListRow icon="bell" title="What to notify me about" onPress={() => router.push('/notification-settings')} />
            )}
            {isPhone && (
              <ListRow icon="gear" title="Phone notification settings" onPress={() => Linking.openSettings()} />
            )}
          </Card>
        </Section>
      )}

      <Section title="Appearance">
        <Card style={styles.choices}>
          <View style={styles.choice}>
            <ThemedText type="smallBold">Theme</ThemedText>
            <Segmented<Settings['theme']>
              options={[
                { value: 'system', label: 'System' },
                { value: 'light', label: 'Light' },
                { value: 'dark', label: 'Dark' },
              ]}
              value={settings.theme}
              onChange={(v) => update({ theme: v })}
            />
          </View>
          <View style={styles.choice}>
            <ThemedText type="smallBold">Text size</ThemedText>
            <Segmented<Settings['textSize']>
              options={[
                { value: 'small', label: 'Small' },
                { value: 'default', label: 'Default' },
                { value: 'large', label: 'Large' },
              ]}
              value={settings.textSize}
              onChange={(v) => update({ textSize: v })}
            />
          </View>
        </Card>
      </Section>

      <Section title="Accessibility">
        <Card>
          <SwitchRow
            icon="contrast"
            title="High contrast"
            value={settings.highContrast}
            onChange={(v) => update({ highContrast: v })}
          />
          <SwitchRow
            icon="motion"
            title="Reduce animations"
            value={settings.reduceMotion}
            onChange={(v) => update({ reduceMotion: v })}
          />
          <ListRow icon="reset" title="Reset settings" onPress={confirmReset} />
        </Card>
      </Section>

      <Button variant="danger" icon="signOut" label="Sign out" onPress={confirmSignOut} />
      <ThemedText type="caption" themeColor="textSecondary" style={styles.version}>
        BrightPath {Constants.expoConfig?.version ?? '1.0.0'}
      </ThemedText>
    </Screen>
  );
}

function SwitchRow(props: { icon: IconName; title: string; value: boolean; onChange: (value: boolean) => void }) {
  return (
    <ListRow
      icon={props.icon}
      title={props.title}
      right={
        <Switch
          value={props.value}
          onValueChange={props.onChange}
          accessibilityLabel={props.title}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  choices: { gap: Spacing.three },
  choice: { gap: Spacing.two },
  version: { textAlign: 'center' },
});
