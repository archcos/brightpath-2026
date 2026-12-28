import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';

import { Fonts, type ThemeColor } from '@/constants/theme';
import { TEXT_SCALE, useSettings } from '@/context/settings-context';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  type?: 'default' | 'title' | 'heading' | 'subtitle' | 'small' | 'smallBold' | 'caption' | 'label' | 'link' | 'code';
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();
  const { settings } = useSettings();
  const base: TextStyle = styles[type];
  const scale = TEXT_SCALE[settings.textSize];

  return (
    <Text
      style={[
        { color: theme[themeColor ?? (type === 'link' ? 'primary' : 'text')] },
        base,
        scale !== 1 && {
          fontSize: (base.fontSize ?? 16) * scale,
          lineHeight: base.lineHeight ? base.lineHeight * scale : undefined,
        },
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  default: { fontFamily: Fonts.regular, fontSize: 16, lineHeight: 24 },
  title: { fontFamily: Fonts.bold, fontSize: 25, lineHeight: 32, letterSpacing: -0.5 },
  heading: { fontFamily: Fonts.bold, fontSize: 18, lineHeight: 24, letterSpacing: -0.3 },
  subtitle: { fontFamily: Fonts.semibold, fontSize: 16, lineHeight: 22, letterSpacing: -0.2 },
  small: { fontFamily: Fonts.regular, fontSize: 14, lineHeight: 21 },
  smallBold: { fontFamily: Fonts.semibold, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: Fonts.medium, fontSize: 12, lineHeight: 17 },
  label: { fontFamily: Fonts.semibold, fontSize: 12, lineHeight: 16 },
  link: { fontFamily: Fonts.semibold, fontSize: 14, lineHeight: 20 },
  code: { fontFamily: Fonts.mono, fontSize: 12 },
});
