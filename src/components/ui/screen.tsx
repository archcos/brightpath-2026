import { useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, type PropsWithChildren, type ReactNode, type RefObject } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { BottomTabInset, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** Space kept between the field being typed in and the top of the keyboard. */
const KEYBOARD_GAP = Spacing.five;

type ScreenProps = PropsWithChildren<{
  /** Tab screens leave room for the tab bar and draw under the status bar themselves. */
  tab?: boolean;
  /** Content of the brand-colored band at the top. The screen then draws under the status bar. */
  hero?: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
  footer?: ReactNode;
}>;

export function Screen({ children, tab, hero, refreshing = false, onRefresh, footer }: ScreenProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  const contentRef = useRef<View>(null);
  const viewport = useRef({ offset: 0, height: 0 });

  /** Scrolls so the focused field sits just above the keyboard (Android; iOS does this natively). */
  const revealFocusedInput = () => {
    const input = TextInput.State.currentlyFocusedInput();
    const content = contentRef.current;
    if (!input || !content) return;
    input.measureLayout(
      content,
      (_x, y, _width, height) => {
        const { offset, height: visible } = viewport.current;
        if (y + height + KEYBOARD_GAP > offset + visible) {
          scrollRef.current?.scrollTo({ y: y + height + KEYBOARD_GAP - visible });
        } else if (y - KEYBOARD_GAP < offset) {
          scrollRef.current?.scrollTo({ y: Math.max(0, y - KEYBOARD_GAP) });
        }
      },
      () => {},
    );
  };

  const onLayout = (e: LayoutChangeEvent) => {
    const height = e.nativeEvent.layout.height;
    const shrank = height < viewport.current.height;
    viewport.current.height = height;
    // The keyboard opened and the visible area got smaller: keep the field being typed in on screen.
    if (Platform.OS === 'android' && shrank && Keyboard.isVisible()) revealFocusedInput();
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      {/* Android: shrink the screen to the space above the keyboard (works with edge-to-edge too).
          iOS: the ScrollView's automaticallyAdjustKeyboardInsets handles it natively. */}
      <KeyboardAvoidingView style={styles.root} behavior="padding" enabled={Platform.OS === 'android'}>
        <ScrollView
          ref={scrollRef}
          // RN types this as RefObject<View> (non-null), but every ref starts as null.
          innerViewRef={contentRef as RefObject<View>}
          onLayout={onLayout}
          onScroll={(e) => {
            viewport.current.offset = e.nativeEvent.contentOffset.y;
          }}
          scrollEventThrottle={32}
          // With a hero the top inset is part of the band, so iOS must not add it again.
          contentInsetAdjustmentBehavior={hero ? 'never' : 'automatic'}
          // Forms: a tap on a button works while the keyboard is open, and dragging dismisses it.
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          automaticallyAdjustKeyboardInsets
          contentContainerStyle={[
            styles.content,
            {
              paddingTop: hero ? 0 : tab ? insets.top + Spacing.three : Spacing.three,
              paddingBottom: (tab ? BottomTabInset : 0) + insets.bottom + Spacing.five,
            },
          ]}
          refreshControl={
            onRefresh ? (
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={hero ? theme.onHero : undefined}
                progressViewOffset={hero ? insets.top : 0}
              />
            ) : undefined
          }>
          {hero && (
            <View style={[styles.hero, { backgroundColor: theme.hero, paddingTop: insets.top + Spacing.three }]}>
              <HeroPath />
              <View style={styles.heroInner}>{hero}</View>
            </View>
          )}
          <View style={styles.inner}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
      {hero && <HeroStatusBar />}
      {footer}
    </View>
  );
}

/** Decorative: the "path" of BrightPath, winding across the corner of the band. */
function HeroPath() {
  const theme = useTheme();
  const road = 'M20 150C70 150 60 96 120 96S180 30 260 30';
  return (
    <View aria-hidden style={styles.path}>
      <Svg width={240} height={150} viewBox="0 0 240 150" fill="none">
        <Path d={road} stroke={theme.onHero} strokeOpacity={0.09} strokeWidth={34} />
        <Path d={road} stroke={theme.sun} strokeOpacity={0.55} strokeWidth={2.5} strokeDasharray="9 11" strokeLinecap="round" />
      </Svg>
    </View>
  );
}

/** Keeps the status bar readable: light icons, on a brand-colored strip once the hero has scrolled away. */
function HeroStatusBar() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  return (
    <>
      {focused && <StatusBar style="light" />}
      <View style={[styles.statusStrip, { height: insets.top, backgroundColor: theme.hero }]} />
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { alignItems: 'center', gap: Spacing.four },
  inner: { width: '100%', maxWidth: MaxContentWidth + Spacing.three * 2, paddingHorizontal: Spacing.three, gap: Spacing.four },
  hero: {
    width: '100%',
    alignItems: 'center',
    overflow: 'hidden',
    paddingBottom: Spacing.four,
    borderBottomLeftRadius: Radius.lg,
    borderBottomRightRadius: Radius.lg,
  },
  heroInner: { width: '100%', maxWidth: MaxContentWidth + Spacing.three * 2, paddingHorizontal: Spacing.three, gap: Spacing.three },
  path: { position: 'absolute', right: 0, bottom: 0, pointerEvents: 'none' },
  statusStrip: { position: 'absolute', top: 0, left: 0, right: 0 },
});
