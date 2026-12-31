import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { EMPTY_PASSWORD, isPasswordReady, NewPasswordFields } from '@/components/new-password-fields';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { IconTile } from '@/components/ui/icon';
import { Screen } from '@/components/ui/screen';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { errorMessage } from '@/services/api';
import { meApi } from '@/services/brightpath';

const leave = () => (router.canGoBack() ? router.back() : router.replace('/settings'));

export default function ChangePasswordScreen() {
  const [current, setCurrent] = useState('');
  const [password, setPassword] = useState(EMPTY_PASSWORD);
  const change = useMutation({ mutationFn: () => meApi.changePassword(current, password.password) });
  const ready = !!current && isPasswordReady(password) && !change.isPending;

  if (change.isSuccess) {
    return (
      <Screen>
        <View style={styles.done}>
          <IconTile icon="check" tone="success" size={88} />
          <ThemedText type="title">Password changed</ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.center}>
            Your other devices were signed out.
          </ThemedText>
        </View>
        <Button label="Done" onPress={leave} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Card style={styles.form}>
        <TextField
          label="Current password"
          icon="lock"
          value={current}
          onChangeText={setCurrent}
          secureTextEntry
          maxLength={72}
          autoComplete="current-password"
          textContentType="password"
        />
        <NewPasswordFields label="New password" value={password} onChange={setPassword} onSubmit={() => ready && change.mutate()} />
        <ThemedText type="caption" themeColor="textSecondary">
          Your other devices will be signed out.
        </ThemedText>
        {change.error && (
          <ThemedText type="small" themeColor="danger" accessibilityLiveRegion="polite">
            {errorMessage(change.error)}
          </ThemedText>
        )}
        <Button label="Change password" onPress={() => change.mutate()} loading={change.isPending} disabled={!ready} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.three },
  done: { alignItems: 'center', gap: Spacing.two, marginVertical: Spacing.four },
  center: { textAlign: 'center' },
});
