import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { IconTile, type IconName } from '@/components/ui/icon';
import { Screen } from '@/components/ui/screen';
import { TextField } from '@/components/ui/text-field';
import { Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/hooks/use-theme';
import { errorMessage } from '@/services/api';

export default function SignInScreen() {
  const theme = useTheme();
  const { signIn, notice } = useAuth();
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const canSubmit = !!login.trim() && !!password && !loading;

  const submit = async () => {
    // The password field's "Go" key bypasses the disabled button, so check here too.
    if (!canSubmit) return;
    setError(undefined);
    setLoading(true);
    try {
      await signIn(login.trim(), password);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen
      tab
      hero={
        <View style={styles.hero}>
          <Image
            source={require('@/assets/images/logo.png')}
            style={styles.logo}
            contentFit="contain"
            alt="BrightPath Assistant"
          />
          <ThemedText type="title" themeColor="onHero" style={styles.center}>
            Learn today.{'\n'}Be ready for tomorrow.
          </ThemedText>
          <Preview />
        </View>
      }>
      <View style={styles.overlap}>
        {notice && !error && (
          <Card tone="warningSoft">
            <ThemedText type="small" accessibilityLiveRegion="polite">
              {notice}
            </ThemedText>
          </Card>
        )}

        <Card style={styles.form}>
          <ThemedText type="heading">Welcome back</ThemedText>
          <TextField
            label="Email or username"
            icon="person"
            value={login}
            onChangeText={setLogin}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username"
            keyboardType="email-address"
            textContentType="username"
            maxLength={255}
            returnKeyType="next"
          />
          <TextField
            label="Password"
            icon="lock"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="current-password"
            textContentType="password"
            maxLength={72}
            returnKeyType="go"
            onSubmitEditing={submit}
          />
          {error && (
            <View style={[styles.error, { backgroundColor: theme.dangerSoft }]}>
              <ThemedText type="small" themeColor="danger" accessibilityLiveRegion="polite">
                {error}
              </ThemedText>
            </View>
          )}
          <Button label="Sign in" onPress={submit} loading={loading} disabled={!canSubmit} />
          <Link href={{ pathname: '/forgot-password', params: { login: login.trim() } }} style={styles.link}>
            <ThemedText type="link">Forgot password?</ThemedText>
          </Link>
        </Card>
      </View>

      <Link href="/sign-up" style={styles.link}>
        <ThemedText themeColor="textSecondary">New here? </ThemedText>
        <ThemedText type="link">Create an account</ThemedText>
      </Link>
    </Screen>
  );
}

/** Decorative: a fan of sample cards, so the page shows what the app is about. */
function Preview() {
  return (
    <View aria-hidden style={styles.preview}>
      <PreviewCard icon="science" color="#15803D" title="Science" meta="New lesson" style={styles.left} />
      <PreviewCard icon="check" color="#B45309" title="Tasks" meta="All done" style={styles.right} />
      <PreviewCard icon="function" color="#3B5BFF" title="Adding fractions" meta="Learned today" style={styles.middle} />
    </View>
  );
}

type PreviewCardProps = { icon: IconName; color: string; title: string; meta: string; style: ViewStyle };

function PreviewCard({ icon, color, title, meta, style }: PreviewCardProps) {
  const theme = useTheme();
  return (
    <View style={[styles.previewCard, { backgroundColor: theme.backgroundElement }, style]}>
      <IconTile icon={icon} background={color} size={34} />
      <ThemedText type="smallBold" numberOfLines={1}>
        {title}
      </ThemedText>
      <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1}>
        {meta}
      </ThemedText>
    </View>
  );
}

const OVERLAP = Spacing.five;

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: Spacing.three, paddingBottom: OVERLAP + Spacing.two },
  logo: { width: '100%', maxWidth: 190, aspectRatio: 4.1 },
  preview: { width: 320, height: 128 },
  previewCard: {
    position: 'absolute',
    gap: Spacing.half,
    padding: Spacing.two + Spacing.one,
    borderRadius: Radius.md,
    boxShadow: '0 10px 24px rgba(8,16,70,0.28)',
  },
  left: { left: 0, top: 18, width: 128, transform: [{ rotate: '-7deg' }] },
  right: { right: 0, top: 18, width: 128, alignItems: 'flex-end', transform: [{ rotate: '7deg' }] },
  middle: { left: 82, top: 6, width: 156 },
  // Lifts the form over the bottom of the header band (Screen puts a gap between them).
  overlap: { width: '100%', maxWidth: 460, alignSelf: 'center', gap: Spacing.three, marginTop: -(OVERLAP + Spacing.four) },
  center: { textAlign: 'center' },
  form: { gap: Spacing.three, padding: Spacing.four },
  error: { borderRadius: Radius.sm, padding: Spacing.two + 2 },
  link: { alignSelf: 'center' },
});
