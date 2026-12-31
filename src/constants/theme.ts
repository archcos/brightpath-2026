import '@/global.css';

import { Platform } from 'react-native';

import type { AvatarColor } from '@/types/api';

export const Colors = {
  light: {
    text: '#12142B',
    textSecondary: '#5B5F7A',
    background: '#F6F7FB',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#EEF0FF',
    border: '#E4E7EF',
    primary: '#1A36B4',
    primarySoft: '#E6EBFF',
    onPrimary: '#FFFFFF',
    success: '#15803D',
    successSoft: '#DCFCE7',
    warning: '#B45309',
    warningSoft: '#FEF3C7',
    danger: '#B91C1C',
    dangerSoft: '#FEE2E2',
    info: '#7C3AED',
    infoSoft: '#F3E8FF',
    // Brand header band: the logo's blue, cyan and yellow.
    hero: '#1A36B4',
    onHero: '#FFFFFF',
    onHeroMuted: '#CBD5FF',
    heroSoft: 'rgba(255,255,255,0.16)',
    cyan: '#22C3EE',
    sun: '#F7E23B',
    onSun: '#12142B',
    // Printed behind icon outlines. Darker in dark mode, so the light outlines stay readable on it.
    iconAccent: '#F7E23B',
  },
  dark: {
    text: '#EDEFFA',
    textSecondary: '#A2A7C4',
    background: '#0B0D1C',
    backgroundElement: '#151938',
    backgroundSelected: '#1E2350',
    border: '#262B55',
    primary: '#8FA6FF',
    primarySoft: '#1E2350',
    onPrimary: '#0B0D1C',
    success: '#4ADE80',
    successSoft: '#14331F',
    warning: '#FBBF24',
    warningSoft: '#3A2A0A',
    danger: '#F87171',
    dangerSoft: '#3B1414',
    info: '#C4B5FD',
    infoSoft: '#2A1F45',
    // Brand header band: the logo's blue, cyan and yellow.
    hero: '#182C92',
    onHero: '#FFFFFF',
    onHeroMuted: '#CBD5FF',
    heroSoft: 'rgba(255,255,255,0.16)',
    cyan: '#22C3EE',
    sun: '#F7E23B',
    onSun: '#12142B',
    // Printed behind icon outlines. Darker in dark mode, so the light outlines stay readable on it.
    iconAccent: '#75640F',
  },
} as const;

/** Behind white initials, in light and dark mode. */
export const AvatarColors: Record<AvatarColor, string> = {
  violet: '#7C3AED',
  green: '#15803D',
  orange: '#B45309',
  pink: '#BE185D',
  teal: '#0F766E',
};

export type ThemeColors = { [K in keyof typeof Colors.light]: string };
export type ThemeColor = keyof ThemeColors;

/** Plus Jakarta Sans, as on the website. One file per weight, so pick a family here and never set `fontWeight`. */
export const Fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  mono: Platform.select({ ios: 'Menlo', default: 'monospace' }),
};

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = { sm: 8, md: 12, lg: 18, pill: 999 } as const;

export const CardShadow = '0 1px 2px rgba(18,20,43,0.05)';

export const BottomTabInset = Platform.select({ ios: 50, android: 80, web: 64 }) ?? 0;
/** Keeps header buttons off the screen edge; the native headers already add their own margin. */
export const HeaderActionInset = Platform.select({ web: 16, default: 0 });
export const MaxContentWidth = 800;
