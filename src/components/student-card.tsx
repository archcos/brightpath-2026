import { type PropsWithChildren } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Spacing } from '@/constants/theme';
import type { AdminStudent } from '@/types/api';
import { plural, sectionName } from '@/utils/format';

/** A student in a teacher's or school admin's list: class, connected parents and unused codes. Tap to open. */
export function StudentCard({ student: s, onPress, children }: PropsWithChildren<{ student: AdminStudent; onPress: () => void }>) {
  return (
    <Card>
      {/* Only this part is pressable: buttons passed as children can't sit inside another button. */}
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Open ${s.fullName}, ${plural(s.parents, 'parent')} connected`}
        style={({ pressed }) => [styles.open, pressed && styles.pressed]}>
        <View style={styles.row}>
          <Avatar emoji={s.avatar} />
          <View style={styles.flex}>
            <ThemedText type="smallBold">{s.fullName}</ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">
              {sectionName(s.section.grade, s.section.name)} • {s.studentCode}
            </ThemedText>
          </View>
          <Icon name="chevronRight" color="textSecondary" />
        </View>
        <View style={styles.badges}>
          <Badge label={s.parents ? plural(s.parents, 'parent') : 'No parent yet'} tone={s.parents ? 'success' : 'neutral'} />
          {s.openCodes > 0 && <Badge label={`${plural(s.openCodes, 'unused code')}`} tone="info" />}
          {s.status === 'inactive' && <Badge label="Inactive" tone="warning" />}
        </View>
      </Pressable>
      {children}
    </Card>
  );
}

const styles = StyleSheet.create({
  open: { gap: Spacing.two },
  pressed: { opacity: 0.6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  flex: { flex: 1, gap: Spacing.half },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
});
