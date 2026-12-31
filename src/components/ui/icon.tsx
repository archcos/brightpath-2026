import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { ICONS, type IconName } from '@/components/ui/icon-paths';
import type { ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type { IconName };

type IconProps = {
  name: IconName;
  size?: number;
  color?: ThemeColor;
  /** Prints the brand's yellow behind the outline. Left out: a light tint of `color`, for small icons in controls. */
  accent?: boolean;
};

/** Decorative: hidden from screen readers, so the control around it needs its own label. */
export function Icon({ name, size = 22, color = 'text', accent }: IconProps) {
  const theme = useTheme();
  const { body = '', line = '', solid }: { body?: string; line?: string; solid?: string } = ICONS[name];
  return (
    <View aria-hidden>
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        {!!body && (
          <Path
            d={body}
            transform="translate(1.7 1.7)"
            fill={theme[accent ? 'iconAccent' : color]}
            fillOpacity={accent ? 1 : 0.24}
          />
        )}
        {solid && <Path d={solid} fill={theme[color]} />}
        <Path
          d={body + line + (solid ?? '')}
          stroke={theme[color]}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}

export type Tone = 'primary' | 'info' | 'success' | 'warning' | 'danger';

type IconTileProps = { icon: IconName; tone?: Tone; background?: string; size?: number };

/** A larger icon with the brand's yellow, or a small notebook with `background` as its cover (subject colors). */
export function IconTile({ icon, tone = 'primary', background, size = 44 }: IconTileProps) {
  if (!background) return <Icon name={icon} size={Math.round(size * 0.72)} color={tone} accent />;
  return (
    <View
      style={[
        styles.notebook,
        {
          width: size * 0.88,
          height: size,
          borderTopRightRadius: size * 0.2,
          borderBottomRightRadius: size * 0.2,
          backgroundColor: background,
        },
      ]}>
      <View style={[styles.spine, { width: size * 0.13 }]} />
      <View style={styles.cover}>
        <Icon name={icon} size={Math.round(size * 0.56)} color="onHero" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  notebook: { flexDirection: 'row', overflow: 'hidden', borderTopLeftRadius: 4, borderBottomLeftRadius: 4 },
  spine: { backgroundColor: 'rgba(0,0,0,0.22)' },
  cover: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
