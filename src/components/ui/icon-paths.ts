type Shape = {
  /** Closed shapes: outlined, with the accent color printed slightly off-register behind them. */
  body?: string;
  /** Outline only. */
  line?: string;
  /** Filled with the icon's own color. */
  solid?: string;
};

const circle = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;

const PAGE = 'M5 4.5a1 1 0 0 1 1-1h7.5L18 8v11.5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z';
const RIBBON = 'M6.5 4.5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1V20L12 16l-5.5 4z';

/**
 * BrightPath's own icons, drawn on a 24 × 24 grid; keep shapes inside 3–21.
 * The native tab bar only takes images: assets/images/tabIcons/*.png are renders of five of these.
 */
export const ICONS = {
  activities: {
    body: 'M4 5.5a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1V9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM4 15a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1v3.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z',
    line: 'M13 6h7M13 8.8h4M13 15.5h7M13 18.3h4',
  },
  assignment: { body: PAGE, line: 'M13.5 3.5V8H18M8.5 12h6M8.5 15.5h4' },
  bell: {
    body: 'M5 17c1.6-1.2 1.8-3 2-5.5C7.3 8 9 6 12 6s4.7 2 5 5.5c.2 2.5.4 4.3 2 5.5z',
    line: 'M12 6V3.2M10 3.2h4M10 19.8a2.1 2.1 0 0 0 4 0',
  },
  book: {
    body: 'M12 6.5C10 5 7 4.5 3.5 4.8v13C7 17.5 10 18 12 19.5c2-1.5 5-2 8.5-1.7v-13C17 4.5 14 5 12 6.5z',
    line: 'M12 6.5v13',
  },
  bookmark: { line: RIBBON },
  bookmarked: { solid: RIBBON },
  bus: {
    body: 'M4 6.5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2V17H4z',
    line: 'M4 11.5h16M12 4.5v7M7.3 14.3h.01M16.7 14.3h.01M6.5 17v2.5M17.5 17v2.5',
  },
  calendar: {
    body: 'M4 7a1.5 1.5 0 0 1 1.5-1.5h13A1.5 1.5 0 0 1 20 7v11.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5z',
    line: 'M4 10h16M8 3.5V7M16 3.5V7M8.7 15l2.3 2.2 4.2-4.4',
  },
  chart: { body: 'M4.5 13H8v6.5H4.5zM10.2 9h3.6v10.5h-3.6zM16 4.5h3.5v15H16z' },
  check: { body: circle(12, 12, 8.5), line: 'M8.2 12.3l2.7 2.7 5-5.6' },
  chevronDown: { line: 'M6 9.5l6 6 6-6' },
  chevronRight: { line: 'M9.5 6l6 6-6 6' },
  child: {
    body: circle(12, 12.8, 7.8),
    line: 'M9.2 11.5h.01M14.8 11.5h.01M8.8 14.9c1.8 2.2 4.6 2.2 6.4 0M12 5c0-1.3.8-2.2 2.2-2.2',
  },
  clock: { body: circle(12, 12, 8.5), line: 'M12 7.5V12l3 2' },
  close: { line: 'M6 6l12 12M18 6L6 18' },
  contrast: { line: circle(12, 12, 8.5), solid: 'M12 3.5a8.5 8.5 0 0 1 0 17z' },
  devices: {
    body: 'M14.5 10.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1z',
    line: 'M18 6.5v-1a1 1 0 0 0-1-1H4.5a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h7M7.5 19.5h4M9.5 15.5v4',
  },
  edit: {
    body: 'M4.5 19.5l1-4.5L16 4.5a1.4 1.4 0 0 1 2 0L19.5 6a1.4 1.4 0 0 1 0 2L9 18.5z',
    line: 'M13.5 7l3.5 3.5',
  },
  exam: { body: PAGE, line: 'M8.6 14.2l2.9-6.4 2.9 6.4M9.6 12.2h3.8M8.6 17.4h5.8' },
  function: { body: 'M4.5 5.5l14 14h-14z', line: 'M8.3 14.3l1.6 1.6H8.3zM14 6.5h5.5M16.7 3.8v5.5' },
  gear: { body: circle(15, 7.5, 2.7) + circle(9, 16.5, 2.7), line: 'M4 7.5h8.3M17.7 7.5H20M4 16.5h2.3M11.7 16.5H20' },
  heart: { body: 'M12 19.8S4 15.2 4 9.4A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 8 1.8c0 5.8-8 10.4-8 10.4z' },
  hide: { line: 'M3.5 10c1.8 2.9 4.7 4.8 8.5 4.8s6.7-1.9 8.5-4.8M12 14.8v3M7 13.6L5.4 16M17 13.6l1.6 2.4' },
  home: { body: 'M4.5 11L12 4l7.5 7v8.5h-15z', line: 'M9.8 19.5v-5h4.4v5' },
  key: { body: circle(8.3, 15.7, 4.2), line: 'M11.3 12.7l8.2-8.2M16.5 7.5L19 10M13.8 10.2l1.8 1.8' },
  lessons: {
    body: 'M6 3.5h11A1.5 1.5 0 0 1 18.5 5v14a1.5 1.5 0 0 1-1.5 1.5H6z',
    line: 'M4 7.5h3.5M4 12h3.5M4 16.5h3.5M11 8.5h4M11 12h4',
  },
  letters: { body: circle(17.4, 15.2, 2.8), line: 'M3 18L7.8 5.5 12.6 18M4.8 13.5h6M20.2 12.2V18' },
  lightbulb: {
    body: 'M9 16.5c0-1.7-3-3-3-6.7a6 6 0 0 1 12 0c0 3.7-3 5-3 6.7z',
    line: 'M9.8 19.8h4.4M12 16.5v-5',
  },
  lock: {
    body: 'M5.5 12a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z',
    line: 'M8.5 11V8a3.5 3.5 0 0 1 7 0v3M12 14.5v2',
  },
  mail: {
    body: 'M3.5 7a1 1 0 0 1 1-1h15a1 1 0 0 1 1 1v10.5a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z',
    line: 'M4 7l8 6.3L20 7',
  },
  map: { body: 'M3.5 6.5l5.5-2 6 2 5.5-2v13l-5.5 2-6-2-5.5 2z', line: 'M9 4.5v13M15 6.5v13' },
  menu: { line: 'M4 7h16M4 12h16M4 17h10' },
  mic: { body: 'M9 6.5a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0z', line: 'M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.8' },
  moon: { body: 'M19.5 14A8 8 0 0 1 10 4.5a8 8 0 1 0 9.5 9.5z' },
  motion: { body: circle(16, 12, 4.2), line: 'M3.5 7.5h8M3.5 12h5M3.5 16.5h8' },
  offline: {
    body: 'M7.5 18.5a4 4 0 0 1-.4-8 5.5 5.5 0 0 1 10.6 1.2 3.5 3.5 0 0 1-.7 6.8z',
    line: 'M4.5 4l15 16.5',
  },
  palette: {
    body: 'M12 4a8.3 8 0 1 0 0 16c1.6 0 1.8-1.2 1.2-2.2-.8-1.4 0-2.8 1.8-2.8h2.5c2 0 3-1.5 3-3.3C20.5 7.3 16.7 4 12 4z',
    line: 'M8 10h.01M12 7.8h.01M16 10h.01M7.8 14h.01',
  },
  party: {
    body: 'M3.6 7l3.6 1.5-2.5 5.3zM10 9.2h4L12 15zM16.8 8.5L20.4 7l-1.1 6.8z',
    line: 'M3 6.5c5 3.4 13 3.4 18 0',
  },
  people: {
    body: circle(9, 8.3, 3.3) + 'M3 19.5a6 6 0 0 1 12 0z',
    line: 'M15.5 5.3a3.3 3.3 0 0 1 0 6M17.6 14.3a6 6 0 0 1 3.4 5.2',
  },
  person: { body: circle(12, 8, 4) + 'M4.5 20a7.5 7 0 0 1 15 0z' },
  plus: { line: 'M12 5v14M5 12h14' },
  project: { body: circle(6.8, 17, 2.7) + circle(17.2, 17, 2.7), line: 'M8.4 14.8L16 4M15.6 14.8L8 4' },
  quiz: {
    body: 'M4 5.5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1V16a1 1 0 0 1-1 1h-6l-4 3.3V17H5a1 1 0 0 1-1-1z',
    line: 'M10 8.9a2 2 0 1 1 2.8 1.9c-.5.2-.8.5-.8 1M12 14.2h.01',
  },
  reset: { line: 'M5 12a7 7 0 1 0 2.2-5.1L5 9M5 4.5V9h4.5' },
  school: { body: 'M4 20v-8.5l8-4 8 4V20z', line: 'M12 7.5V3h4l-1 1.4 1 1.4h-4M10 20v-4.5h4V20' },
  science: {
    body: 'M10 4v5.5L4.8 18A1.4 1.4 0 0 0 6 20h12a1.4 1.4 0 0 0 1.2-2L14 9.5V4z',
    line: 'M8.5 4h7M7.2 14.5h9.6',
  },
  search: { body: circle(10.5, 10.5, 6.2), line: 'M15.1 15.1L20 20' },
  show: { body: 'M3 12s3.2-6 9-6 9 6 9 6-3.2 6-9 6-9-6-9-6z', line: circle(12, 12, 2.6) },
  signOut: {
    line: 'M12.5 4.5h-7a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h7M16 8.5l3.5 3.5-3.5 3.5M19.5 12H9.5',
  },
  speech: {
    body: 'M4 6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1h-7l-4.5 3.7v-3.7H5a1 1 0 0 1-1-1z',
    line: 'M8 9h8M8 12.3h5',
  },
  sun: {
    body: circle(12, 12, 4.2),
    line: 'M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4',
  },
  waiting: {
    body: 'M7 4h10v3c0 2.5-3.5 3.5-3.5 5s3.5 2.5 3.5 5v3H7v-3c0-2.5 3.5-3.5 3.5-5S7 9.5 7 7z',
    line: 'M5.5 4h13M5.5 20h13',
  },
  warning: { body: 'M12 4.5l8.5 15h-17z', line: 'M12 10v4.2M12 16.8h.01' },
} satisfies Record<string, Shape>;

export type IconName = keyof typeof ICONS;
