import { NativeTabs } from 'expo-router/unstable-native-tabs';

import { Fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Renders of the same icons as in ui/icon-paths: the native tab bar only takes images.
const TABS = [
  { name: 'index', label: 'Home', icon: require('@/assets/images/tabIcons/home.png'), selected: require('@/assets/images/tabIcons/home-selected.png') },
  { name: 'lessons', label: 'Lessons', icon: require('@/assets/images/tabIcons/book.png'), selected: require('@/assets/images/tabIcons/book-selected.png') },
  { name: 'activities', label: 'Activities', icon: require('@/assets/images/tabIcons/activities.png'), selected: require('@/assets/images/tabIcons/activities-selected.png') },
  { name: 'calendar', label: 'Calendar', icon: require('@/assets/images/tabIcons/calendar.png'), selected: require('@/assets/images/tabIcons/calendar-selected.png') },
  { name: 'profile', label: 'Profile', icon: require('@/assets/images/tabIcons/person.png'), selected: require('@/assets/images/tabIcons/person-selected.png') },
];

export default function AppTabs() {
  const theme = useTheme();

  return (
    <NativeTabs
      backgroundColor={theme.backgroundElement}
      indicatorColor={theme.primarySoft}
      tintColor={theme.primary}
      labelStyle={{ default: { fontFamily: Fonts.medium }, selected: { fontFamily: Fonts.semibold, color: theme.primary } }}>
      {TABS.map((tab) => (
        <NativeTabs.Trigger key={tab.name} name={tab.name}>
          <NativeTabs.Trigger.Label>{tab.label}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon src={{ default: tab.icon, selected: tab.selected }} renderingMode="template" />
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
