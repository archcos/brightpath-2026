import { StyleSheet, View } from 'react-native';

import { SideMenu } from '@/components/side-menu';
import { ThemedText } from '@/components/themed-text';
import { Avatar } from '@/components/ui/avatar';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';

/**
 * Header band content for teacher, school admin and super admin home screens: a greeting by first name, with the
 * school (or other context) above it. Theme, settings and sign out live in the side menu.
 */
export function StaffHeader({ eyebrow }: { eyebrow?: string }) {
  const { user } = useAuth();
  return (
    <View style={styles.row}>
      <Avatar emoji={user?.avatar} size={52} />
      <View style={styles.flex}>
        {eyebrow && (
          <ThemedText type="small" themeColor="onHeroMuted">
            {eyebrow}
          </ThemedText>
        )}
        <ThemedText type="title" themeColor="onHero">
          Hi{user ? `, ${user.firstName}` : ''}!
        </ThemedText>
      </View>
      <SideMenu />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  flex: { flex: 1 },
});
