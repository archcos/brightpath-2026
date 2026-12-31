import { SymbolView, type AndroidSymbol, type SFSymbol } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import type { ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const symbol = (ios: SFSymbol, material: AndroidSymbol) => ({ ios, android: material, web: material });

/** SF Symbols on iOS, Material Symbols on Android and web. */
const ICONS = {
  activities: symbol('checklist', 'checklist'),
  assignment: symbol('pencil.and.list.clipboard', 'assignment'),
  bell: symbol('bell.fill', 'notifications'),
  book: symbol('book.fill', 'menu_book'),
  bookmark: symbol('bookmark', 'bookmark_border'),
  bookmarked: symbol('bookmark.fill', 'bookmark'),
  bus: symbol('bus.fill', 'directions_bus'),
  calendar: symbol('calendar', 'calendar_month'),
  chart: symbol('chart.bar.fill', 'bar_chart'),
  check: symbol('checkmark.circle.fill', 'check_circle'),
  chevronRight: symbol('chevron.right', 'chevron_right'),
  child: symbol('face.smiling.fill', 'child_care'),
  clock: symbol('clock.fill', 'schedule'),
  close: symbol('xmark', 'close'),
  contrast: symbol('circle.lefthalf.filled', 'contrast'),
  devices: symbol('laptopcomputer.and.iphone', 'devices'),
  edit: symbol('pencil', 'edit'),
  exam: symbol('graduationcap.fill', 'school'),
  function: symbol('function', 'calculate'),
  gear: symbol('gearshape.fill', 'settings'),
  heart: symbol('heart.fill', 'favorite'),
  hide: symbol('eye.slash.fill', 'visibility_off'),
  home: symbol('house.fill', 'home'),
  key: symbol('key.fill', 'key'),
  lessons: symbol('books.vertical.fill', 'auto_stories'),
  lightbulb: symbol('lightbulb.fill', 'lightbulb'),
  lock: symbol('lock.fill', 'lock'),
  mail: symbol('envelope.fill', 'mail'),
  map: symbol('map.fill', 'map'),
  menu: symbol('line.3.horizontal', 'menu'),
  mic: symbol('mic.fill', 'mic'),
  moon: symbol('moon.fill', 'dark_mode'),
  offline: symbol('wifi.slash', 'wifi_off'),
  palette: symbol('paintpalette.fill', 'palette'),
  party: symbol('party.popper.fill', 'celebration'),
  people: symbol('person.2.fill', 'groups'),
  person: symbol('person.fill', 'person'),
  plus: symbol('plus', 'add'),
  project: symbol('hammer.fill', 'rocket_launch'),
  quiz: symbol('questionmark.circle.fill', 'quiz'),
  reset: symbol('arrow.counterclockwise', 'restart_alt'),
  school: symbol('building.2.fill', 'domain'),
  science: symbol('testtube.2', 'science'),
  search: symbol('magnifyingglass', 'search'),
  show: symbol('eye.fill', 'visibility'),
  signOut: symbol('rectangle.portrait.and.arrow.right', 'logout'),
  sparkles: symbol('sparkles', 'auto_awesome'),
  speech: symbol('bubble.left.and.bubble.right.fill', 'forum'),
  sun: symbol('sun.max.fill', 'light_mode'),
  waiting: symbol('hourglass', 'hourglass_top'),
  warning: symbol('exclamationmark.triangle.fill', 'warning'),
} as const;

export type IconName = keyof typeof ICONS;

/** Decorative: hidden from screen readers, so the control around it needs its own label. */
export function Icon({ name, size = 22, color = 'text' }: { name: IconName; size?: number; color?: ThemeColor }) {
  const theme = useTheme();
  return (
    <View aria-hidden>
      <SymbolView name={ICONS[name]} size={size} tintColor={theme[color]} />
    </View>
  );
}

export type Tone = 'primary' | 'info' | 'success' | 'warning' | 'danger';

/** An icon on a softly tinted square, or on solid `background` for colors outside the theme (subjects). */
export function IconTile({
  icon,
  tone = 'primary',
  background,
  size = 44,
}: {
  icon: IconName;
  tone?: Tone;
  background?: string;
  size?: number;
}) {
  const theme = useTheme();
  return (
    <View
      style={[styles.tile, { width: size, height: size, borderRadius: size * 0.28, backgroundColor: background ?? `${theme[tone]}1F` }]}>
      <Icon name={icon} size={Math.round(size * 0.5)} color={background ? 'onHero' : tone} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'center' },
});
