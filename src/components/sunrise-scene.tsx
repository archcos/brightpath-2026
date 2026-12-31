import { useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';

const WIDTH = 360;

/** Decorative: a path from the reader, past a school, to the sunrise. Fills the full screen width at any size. */
export function SunriseScene({ height }: { height: number }) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  return (
    <View aria-hidden style={{ width, height, alignSelf: 'center', backgroundColor: theme.hero }}>
      {/* The drawing stays centered; wider screens only see more of the plain hills. */}
      <Svg width={width} height={height} viewBox={`${(WIDTH - width) / 2} 0 ${width} ${height}`} fill="none">
        <Path
          d="M246 20V8M216.3 32.3l-8.5-8.5M275.7 32.3l8.5-8.5M204 62h-12M288 62h12"
          stroke="#F7E23B"
          strokeWidth={4}
          strokeLinecap="round"
        />
        <Circle cx={246} cy={62} r={28} fill="#F7E23B" />
        <Path
          d="M-1800 92H-60C10 92 50 66 112 68s110 26 170 14 90-2 150 10H2160V200H-1800z"
          fill="#3A66E8"
        />
        {/* School */}
        <Path d="M106 34V16h16l-4 5 4 5h-16" fill="#F7E23B" stroke="#FFFFFF" strokeWidth={2} strokeLinejoin="round" />
        <Path d="M72 76V50l34-17 34 17v26z" fill="#FFFFFF" />
        <Path d="M66 52l40-20 40 20" stroke="#22C3EE" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        <Rect x={99} y={57} width={14} height={18} rx={2} fill="#1A36B4" />
        <Rect x={81} y={58} width={10} height={9} rx={1.5} fill="#22C3EE" />
        <Rect x={121} y={58} width={10} height={9} rx={1.5} fill="#22C3EE" />
        <Path
          d="M-1800 112H-60C20 112 60 88 140 94s120 24 200 10 90-2 140 8H2160V200H-1800z"
          fill="#22C3EE"
        />
        {/* The path */}
        <Path
          d="M150 160c-4-24 62-26 54-42-6-10 32-14 36-31h8c2 20-30 22-22 33 14 20-34 22-26 40z"
          fill="#FFF8C9"
        />
        {/* Trees */}
        <Path d="M36 104V90M54 100V88M318 108V92" stroke="#1A36B4" strokeWidth={3} strokeLinecap="round" />
        <Circle cx={36} cy={82} r={10} fill="#8BE6FB" />
        <Circle cx={54} cy={83} r={7} fill="#8BE6FB" />
        <Circle cx={318} cy={84} r={11} fill="#8BE6FB" />
      </Svg>
    </View>
  );
}
