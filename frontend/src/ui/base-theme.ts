import { rem, type CSSVariablesResolver, type MantineThemeOverride } from '@mantine/core';

const customTheme = {
  game: {
    blue: "#2446A1",
    red: "#A14624",
    yellow: "#EAB000",
    gold: "#9C8B65",
    silver: "#747A78",
    crystal: "#6B4777",
    sapphire: "#104070",
    emerald: "#457865",
    ruby: "#781810",
    za: "#32796B",
  },
  type: {
    normal: '#9FA19F',
    fighting: '#FF8000',
    fly: '#81B9EF',
    poison: '#9141CB',
    ground: '#915121',
    rock: '#AFA981',
    bug: '#91A119',
    ghost: '#704170',
    steel: '#60A1B8',
    fire: '#E62829',
    water: '#2980EF',
    grass: '#3FA129',
    electric: '#FAC000',
    psychic: '#EF4179',
    ice: '#3FD8FF',
    dragon: '#5060E1',
    dark: '#50413F',
    fairy: '#EF70EF',
    stellar: '#F6A516',
    unknown: '#64A894',
  },
  stats: {
    hp: '#4caf70',
    atk: '#f08030',
    def: '#f0c030',
    spa: '#6890f0',
    spd: '#78c850',
    spe: '#f85888',
  },
  contest: {
    cool: '#EA7254',
    beauty: '#63B9D6',
    cute: '#E681B3',
    smart: '#5DC27B',
    tough: '#DEC02C',
  },
  misc: {
    genderMale: '#00C6AD',
    genderFemale: '#FF4273',
    markBlue: '#7077E4',
    markPink: '#F681DD',
  },
};

type CustomTheme = typeof customTheme;

declare module '@mantine/core' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface MantineThemeOther extends CustomTheme {
  }
}

export const baseTheme = {
  fontFamily: "'Inter Variable', Inter, system-ui, 'Segoe UI', sans-serif",
  headings: { fontFamily: "'Space Grotesk Variable', 'Space Grotesk', 'Inter Variable', Inter, system-ui, sans-serif" },
  primaryShade: { light: 6, dark: 6 },
  primaryColor: 'primary',
  white: '#f6f4ff', // --mantine-color-white, card/body bg (light)
  black: '#1b1636', // --mantine-color-text, text color (light)
  // autoContrast: true,
  colors: {
    white: [
      '#f7f6fc',
      '#f5f3fc',
      '#f1effb',
      '#f6f4ff',
      '#faf9ff',
      '#eeecf8',
      '#e9e6f5',
      '#ddd9ee',
      '#5b4fa8',
      '#0f0b22',
    ],
    gray: [
      '#eceaf6',
      '#e3e0f1',
      '#dbd8ea',
      '#cbc7de',
      '#bab6cf',
      '#9794ad',
      '#706c8c',
      '#514d6d',
      '#2f2c47',
      '#0d0c18',
    ],
    primary: [
      '#f0ecff',
      '#e4dcff',
      '#cfc2ff',
      '#b7a4ff',
      '#a08cf5',
      '#8a73ea',
      '#6a55d8',
      '#5843bd',
      '#453497',
      '#120f26',
    ],
    dark: [
      '#f3f1ff',
      '#d9d6f2',
      '#b4afd8',
      '#7d78a8',
      '#4a4575',
      '#37325c',
      '#272348',
      '#1c1938',
      '#141229',
      '#0b0a17',
    ],
    red: [
      "#ffeeea",
      "#f9ddd9",
      "#e9bab3",
      "#da958a",
      "#cd7668",
      "#c96b5c",
      "#c35746",
      "#ac4737",
      "#9a3e2f",
      "#883226"
    ],
    blue: [
      "#eaf5ff",
      "#dae7f6",
      "#b8cbe3",
      "#92aed1",
      "#7395c2",
      "#5c84b8",
      "#527eb6",
      "#426ca1",
      "#376091",
      "#275382"
    ],
  },
  fontSizes: {
    xs: rem(12),
    sm: rem(14),
    md: rem(16),
    lg: rem(20),
    xl: rem(24),
  },
  shadows: {
    xs: `0 ${rem(1)} ${rem(2)} rgba(5, 3, 20, 0.16)`,
    sm: `0 ${rem(2)} ${rem(8)} rgba(5, 3, 20, 0.18)`,
    md: `0 ${rem(6)} ${rem(18)} rgba(5, 3, 20, 0.24)`,
    lg: `0 ${rem(10)} ${rem(30)} rgba(5, 3, 20, 0.3)`,
    xl: `0 ${rem(16)} ${rem(48)} rgba(5, 3, 20, 0.36)`,
  },
  spacing: {
    xs: rem(2),
    sm: rem(4),
    md: rem(10),
    lg: rem(16),
    xl: rem(32)
  },
  radius: {
    xs: rem(4),
    sm: rem(8),
    md: rem(12),
    lg: rem(16),
    xl: rem(24),
  },
  breakpoints: {
    xs: '36rem', // rem(576),
    sm: '48rem', // rem(768),
    md: '64rem', // rem(1024),
    lg: '80rem', // rem(1280),
    xl: '93rem', // rem(1488),
  },
  other: customTheme,
} satisfies MantineThemeOverride;

export const cssVariablesResolver: CSSVariablesResolver = (theme) => ({
  variables: {
    '--iris-cyan': '#7de3ff',
    '--iris-lilac': '#b7a4ff',
    '--iris-pink': '#ff9fd6',
    '--iris-gradient': 'linear-gradient(110deg, #7de3ff, #b7a4ff 50%, #ff9fd6)',
    '--iris-blur': 'blur(24px)',
    '--iris-on-gradient': '#0b0a17',
    '--iris-radius-panel': '20px',
    '--iris-radius-slot': '14px',
  },
  light: {
    '--iris-aurora': 'radial-gradient(70% 70% at 10% 0%, #d9d0ff, transparent 70%), radial-gradient(60% 70% at 100% 100%, #ffd6ee, transparent 70%)',
    '--iris-chrome-bg': 'rgba(36, 29, 78, 0.92)',
    '--iris-glass-border': 'rgba(70, 52, 151, 0.18)',
    '--iris-slot-bg': 'rgba(255, 255, 255, 0.6)',
    '--iris-glass-bg': 'rgba(255, 255, 255, 0.55)',
    '--iris-glow': 'rgba(106, 85, 216, 0.35)',
    '--button-hover': 'var(--mantine-color-gray-0)',
    '--mantine-color-disabled': 'var(--mantine-color-white-5)',
  },
  dark: {
    '--iris-aurora': 'radial-gradient(70% 70% at 10% 0%, #2b2468, transparent 70%), radial-gradient(60% 70% at 100% 100%, #4a1d52, transparent 70%)',
    '--iris-chrome-bg': 'rgba(11, 10, 23, 0.55)',
    '--iris-glass-border': 'rgba(255, 255, 255, 0.14)',
    '--iris-slot-bg': 'rgba(255, 255, 255, 0.06)',
    '--iris-glass-bg': 'rgba(255, 255, 255, 0.06)',
    '--iris-glow': 'rgba(125, 227, 255, 0.45)',
    '--mantine-color-disabled-color': 'var(--mantine-color-dark-1)',
  },
});
