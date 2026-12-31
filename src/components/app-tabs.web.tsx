import { TabList, TabSlot, TabTrigger, Tabs, type TabListProps, type TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon, type IconName } from '@/components/ui/icon';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const TABS = [
  { name: 'index', href: '/', label: 'Home', icon: 'home' },
  { name: 'lessons', href: '/lessons', label: 'Lessons', icon: 'book' },
  { name: 'activities', href: '/activities', label: 'Activities', icon: 'activities' },
  { name: 'calendar', href: '/calendar', label: 'Calendar', icon: 'calendar' },
  { name: 'profile', href: '/profile', label: 'Profile', icon: 'person' },
] as const;

export default function AppTabs() {
  const theme = useTheme();
  return (
    <Tabs style={{ flex: 1, backgroundColor: theme.background }}>
      <TabSlot style={{ height: '100%', backgroundColor: theme.background }} />
      <TabList asChild>
        <BottomBar>
          {TABS.map((tab) => (
            <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
              <TabButton icon={tab.icon} label={tab.label}>
                {tab.label}
              </TabButton>
            </TabTrigger>
          ))}
        </BottomBar>
      </TabList>
    </Tabs>
  );
}

function TabButton({ children, isFocused, icon, label, ...props }: TabTriggerSlotProps & { icon: IconName; label: string }) {
  const theme = useTheme();
  return (
    <Pressable
      {...props}
      accessibilityLabel={label}
      accessibilityState={{ selected: !!isFocused }}
      style={styles.tab}>
      <Icon name={icon} size={24} color={isFocused ? 'primary' : 'textSecondary'} accent={isFocused} />
      <ThemedText type="caption" style={{ color: isFocused ? theme.primary : theme.textSecondary }}>
        {children}
      </ThemedText>
    </Pressable>
  );
}

function BottomBar(props: TabListProps) {
  const theme = useTheme();
  return (
    <View {...props} style={[styles.bar, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
      {props.children}
    </View>
  );
}

const styles = StyleSheet.create({
  // Attached to the bottom edge, like the phone's own tab bar.
  bar: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  tab: { flex: 1, maxWidth: 120, alignItems: 'center', paddingVertical: Spacing.two, gap: Spacing.half },
});
