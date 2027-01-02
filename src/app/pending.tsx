import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { IconTile, type IconName } from '@/components/ui/icon';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { errorMessage } from '@/services/api';
import type { User } from '@/types/api';
import { confirmDestructive } from '@/utils/confirm';

function explain(user: User | null): { icon: IconName; title: string; body: string } {
  const school = user?.school?.name ?? 'your school';
  if (user?.school && user.school.active === false) {
    return {
      icon: 'school',
      title: 'School not active',
      body: `${school} isn't active on BrightPath right now. Please contact your school.`,
    };
  }
  if (user?.status === 'disabled') {
    return { icon: 'lock', title: 'Account disabled', body: 'Please contact your school.' };
  }
  if (user?.role === 'admin') {
    return {
      icon: 'waiting',
      title: 'Waiting for approval',
      body: `BrightPath needs to approve your admin account for ${school}.`,
    };
  }
  return {
    icon: 'waiting',
    title: 'Waiting for approval',
    body: `Your admin at ${school} needs to approve your account.`,
  };
}

/** Shown to accounts that can't use the app yet: pending approval, or a teacher/admin of a deactivated school. */
export default function PendingScreen() {
  const { user, refresh, signOut } = useAuth();
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string>();
  const [checkedAt, setCheckedAt] = useState<Date>();
  const info = explain(user);

  const check = async () => {
    setChecking(true);
    setError(undefined);
    try {
      await refresh();
      setCheckedAt(new Date());
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setChecking(false);
    }
  };

  const confirmSignOut = async () => {
    if (await confirmDestructive('Sign out?', 'You can sign back in anytime to check your status.', 'Sign out')) {
      await signOut();
    }
  };

  return (
    <Screen tab>
      <View style={styles.hero}>
        <IconTile icon={info.icon} size={88} />
        <ThemedText type="title" style={styles.center}>
          {info.title}
        </ThemedText>
      </View>
      <Card>
        <ThemedText>
          {info.body}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Signed in as @{user?.username}
        </ThemedText>
      </Card>
      {error && (
        <ThemedText type="small" themeColor="danger" accessibilityLiveRegion="polite">
          {error}
        </ThemedText>
      )}
      {checkedAt && !error && (
        <ThemedText type="caption" themeColor="textSecondary" style={styles.center} accessibilityLiveRegion="polite">
          Still waiting. Checked at {checkedAt.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}.
        </ThemedText>
      )}
      <Button label="Check again" onPress={check} loading={checking} />
      <Button variant="ghost" label="Sign out" onPress={confirmSignOut} />
      {user?.status === 'pending' && (
        <Button
          variant="ghost"
          label="Delete my account"
          onPress={() => Linking.openURL('https://brightpath-solutions.online/delete-account')}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: Spacing.two, marginTop: Spacing.five },
  center: { textAlign: 'center' },
});
