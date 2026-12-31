import { Switch as NativeSwitch, type SwitchProps } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

// Web only: without it the browser version shows a teal thumb when on.
const webThumb = { activeThumbColor: '#FFFFFF' };

/** The system switch in the app's colors, with a track you can see when it's off. */
export function Switch(props: Omit<SwitchProps, 'trackColor' | 'thumbColor'>) {
  const theme = useTheme();
  return (
    <NativeSwitch
      {...props}
      {...webThumb}
      thumbColor="#FFFFFF"
      trackColor={{ true: theme.primary, false: `${theme.textSecondary}66` }}
    />
  );
}
