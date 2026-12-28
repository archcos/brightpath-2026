import { router } from 'expo-router';
import { useState } from 'react';

import { ThemedText } from '@/components/themed-text';
import { IconTile } from '@/components/ui/icon';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Screen } from '@/components/ui/screen';
import { DateField } from '@/components/ui/date-field';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useChild } from '@/context/child-context';
import { errorMessage } from '@/services/api';
import { meApi } from '@/services/brightpath';
import { CONNECTION_CODE, isValidISODate, maskConnectionCode, toISODate } from '@/utils/format';

export default function ConnectChildScreen() {
  const { refresh } = useAuth();
  const { selectChild } = useChild();
  const [code, setCode] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  const dateValid = isValidISODate(birthDate) && birthDate <= toISODate(new Date());
  const valid = CONNECTION_CODE.test(code) && dateValid;

  const submit = async () => {
    if (!valid || loading) return;
    setError(undefined);
    setLoading(true);
    try {
      const { child } = await meApi.connectChild(code, birthDate);
      selectChild(child.id);
      await refresh().catch(() => {});
      if (router.canGoBack()) router.back();
      else router.replace('/');
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Card tone="primarySoft" style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
        <IconTile icon="key" />
        <ThemedText type="small" style={{ flex: 1 }}>
          Ask the teacher or school for a code. Each parent needs their own.
        </ThemedText>
      </Card>
      <TextField
        label="Connection code"
        placeholder="ABCD-2345"
        value={code}
        onChangeText={(t) => setCode(maskConnectionCode(t))}
        autoCapitalize="characters"
        autoCorrect={false}
        autoComplete="off"
        maxLength={9}
      />
      <DateField
        label="Child's birth date"
        mode="date"
        value={birthDate}
        onChange={setBirthDate}
        max={toISODate(new Date())}
      />
      {error && (
        <ThemedText type="small" themeColor="danger" accessibilityLiveRegion="polite">
          {error}
        </ThemedText>
      )}
      <Button label="Connect" onPress={submit} loading={loading} disabled={!valid} />
    </Screen>
  );
}
