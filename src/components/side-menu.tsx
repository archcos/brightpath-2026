import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Animated, Modal, PanResponder, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { ListRow } from '@/components/ui/list-row';
import { Switch } from '@/components/ui/switch';
import { Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useSettings } from '@/context/settings-context';
import { useColorMode, useTheme } from '@/hooks/use-theme';
import { confirmDestructive } from '@/utils/confirm';
import { ROLE_LABEL } from '@/utils/roles';

const PANEL_WIDTH = 320;

/** ☰ button that slides in a panel from the right with who's signed in, their profile, settings and sign out. Swipe right to close. */
export function SideMenu() {
  const theme = useTheme();
  const mode = useColorMode();
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuth();
  const { settings, update } = useSettings();
  const [open, setOpen] = useState(false);
  // 0 = open, 1 = off screen to the right.
  const [offset] = useState(() => new Animated.Value(1));

  const animateTo = (to: 0 | 1, done?: () => void) => {
    if (settings.reduceMotion) {
      offset.setValue(to);
      done?.();
      return;
    }
    Animated.timing(offset, { toValue: to, duration: 220, useNativeDriver: true }).start(() => done?.());
  };
  const show = () => {
    setOpen(true);
    animateTo(0);
  };
  const hide = (then?: () => void) =>
    animateTo(1, () => {
      setOpen(false);
      then?.();
    });

  const swipe = PanResponder.create({
    onMoveShouldSetPanResponder: (_e, g) => g.dx > 10 && Math.abs(g.dx) > Math.abs(g.dy),
    onPanResponderMove: (_e, g) => offset.setValue(Math.max(0, g.dx) / PANEL_WIDTH),
    onPanResponderRelease: (_e, g) => (g.dx > PANEL_WIDTH / 3 || g.vx > 0.5 ? hide() : animateTo(0)),
    onPanResponderTerminate: () => animateTo(0),
  });

  const go = (href: Href) => () => hide(() => router.push(href));

  const confirmSignOut = () =>
    hide(async () => {
      if (await confirmDestructive('Sign out?', 'You will need your password to sign back in.', 'Sign out')) await signOut();
    });

  return (
    <>
      <Pressable
        onPress={show}
        accessibilityRole="button"
        accessibilityLabel="Open menu"
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: theme.heroSoft },
          pressed && styles.pressed,
        ]}>
        <Icon name="menu" color="onHero" />
      </Pressable>

      <Modal visible={open} transparent statusBarTranslucent animationType="none" onRequestClose={() => hide()}>
        <View style={styles.fill}>
          <Animated.View
            style={[StyleSheet.absoluteFill, styles.scrim, { opacity: offset.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }]}>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={() => hide()}
              accessibilityRole="button"
              accessibilityLabel="Close menu"
            />
          </Animated.View>
          <Animated.View
            {...swipe.panHandlers}
            accessibilityViewIsModal
            style={[
              styles.panel,
              {
                backgroundColor: theme.background,
                borderColor: theme.border,
                paddingBottom: insets.bottom + Spacing.three,
                transform: [{ translateX: offset.interpolate({ inputRange: [0, 1], outputRange: [0, PANEL_WIDTH] }) }],
              },
            ]}>
            <View style={[styles.header, { backgroundColor: theme.hero, paddingTop: insets.top + Spacing.three }]}>
              <View style={[styles.circle, { backgroundColor: theme.cyan }]} />
              <View style={styles.top}>
                <Avatar person={user} size={56} />
                <Pressable
                  onPress={() => hide()}
                  accessibilityRole="button"
                  accessibilityLabel="Close menu"
                  style={({ pressed }) => [styles.button, { backgroundColor: theme.heroSoft }, pressed && styles.pressed]}>
                  <Icon name="close" color="onHero" />
                </Pressable>
              </View>
              <View>
                <ThemedText type="heading" themeColor="onHero">
                  {user?.displayName}
                </ThemedText>
                <ThemedText type="small" themeColor="onHeroMuted">
                  {user ? ROLE_LABEL[user.role] : ''}
                  {user?.school ? ` • ${user.school.name}` : ''}
                </ThemedText>
              </View>
            </View>

            <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
              <ListRow icon="person" title="My profile" onPress={go('/edit-profile')} />
              <ListRow icon="lock" tone="success" title="Change password" onPress={go('/change-password')} />
              <ListRow icon="gear" tone="info" title="Settings" onPress={go('/settings')} />
              <View style={[styles.line, { backgroundColor: theme.border }]} />
              <ListRow
                icon="moon"
                tone="warning"
                title="Dark mode"
                right={
                  <Switch
                    value={mode === 'dark'}
                    onValueChange={(v) => update({ theme: v ? 'dark' : 'light' })}
                    accessibilityLabel="Dark mode"
                  />
                }
              />
            </ScrollView>
            <View style={styles.footer}>
              <Button variant="danger" icon="signOut" label="Sign out" onPress={confirmSignOut} />
            </View>
          </Animated.View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.7 },
  fill: { flex: 1, flexDirection: 'row', justifyContent: 'flex-end' },
  scrim: { backgroundColor: 'rgba(0,0,0,0.45)' },
  panel: {
    width: PANEL_WIDTH,
    maxWidth: '85%',
    height: '100%',
    borderLeftWidth: StyleSheet.hairlineWidth,
  },
  header: { paddingHorizontal: Spacing.three, paddingBottom: Spacing.four, gap: Spacing.three, overflow: 'hidden' },
  circle: { position: 'absolute', width: 180, height: 180, top: -90, right: -60, borderRadius: Radius.pill, opacity: 0.16 },
  top: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  scroll: { flex: 1 },
  content: { padding: Spacing.three, gap: Spacing.two },
  line: { height: StyleSheet.hairlineWidth, marginVertical: Spacing.one },
  footer: { paddingHorizontal: Spacing.three },
});
