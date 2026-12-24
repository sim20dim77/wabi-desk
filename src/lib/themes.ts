import { applySystemBarsStyle } from '@/lib/system-bars'

export const THEME_IDS = ['paper', 'night', 'sage', 'amber', 'slate', 'neon'] as const

export type ThemeId = (typeof THEME_IDS)[number]

export interface ThemeColors {
  bg: string
  surface: string
  ink: string
  muted: string
  line: string
  accent: string
  accentText: string
  orbRing: string
  orbRingInner: string
}

export interface ThemeDefinition {
  id: ThemeId
  name: string
  description: string
  dark: boolean
  colors: ThemeColors
}

export const DEFAULT_THEME_ID: ThemeId = 'paper'

export const THEMES: readonly ThemeDefinition[] = [
  {
    id: 'paper',
    name: 'Тёплая бумага',
    description: 'Светлая, тёплая, спокойная',
    dark: false,
    colors: {
      bg: '#f2f1ed',
      surface: '#f7f6f2',
      ink: '#22211f',
      muted: '#6f6d67',
      line: 'rgba(34, 33, 31, 0.14)',
      accent: '#e4586b',
      accentText: '#c0394d',
      orbRing: 'rgba(247, 246, 242, 0.3)',
      orbRingInner: 'rgba(247, 246, 242, 0.18)',
    },
  },
  {
    id: 'night',
    name: 'Ночное небо',
    description: 'Тёмная, с коралловым светом',
    dark: true,
    colors: {
      bg: '#14161c',
      surface: '#1d2029',
      ink: '#ecebe6',
      muted: '#9a9ca6',
      line: 'rgba(236, 235, 230, 0.14)',
      accent: '#ff7a8a',
      accentText: '#ff9aa6',
      orbRing: 'rgba(29, 32, 41, 0.3)',
      orbRingInner: 'rgba(29, 32, 41, 0.18)',
    },
  },
  {
    id: 'sage',
    name: 'Шалфей',
    description: 'Светлая, зелёная, приглушённая',
    dark: false,
    colors: {
      bg: '#eef2ec',
      surface: '#f6f8f4',
      ink: '#1f2a24',
      muted: '#5d6b62',
      line: 'rgba(31, 42, 36, 0.14)',
      accent: '#3f9a74',
      accentText: '#2b7556',
      orbRing: 'rgba(246, 248, 244, 0.3)',
      orbRingInner: 'rgba(246, 248, 244, 0.18)',
    },
  },
  {
    id: 'amber',
    name: 'Янтарь',
    description: 'Песочный фон и тёплый оранжевый акцент',
    dark: false,
    colors: {
      bg: '#f5ecdc',
      surface: '#fbf5ea',
      ink: '#3a2e22',
      muted: '#7a6a58',
      line: 'rgba(58, 46, 34, 0.14)',
      accent: '#e08a2e',
      accentText: '#a35d12',
      orbRing: 'rgba(251, 245, 234, 0.3)',
      orbRingInner: 'rgba(251, 245, 234, 0.18)',
    },
  },
  {
    id: 'slate',
    name: 'Холодный сланец',
    description: 'Светлая, голубоватая, с синим акцентом',
    dark: false,
    colors: {
      bg: '#e9eef4',
      surface: '#f3f6f9',
      ink: '#16212e',
      muted: '#5a6878',
      line: 'rgba(22, 33, 46, 0.14)',
      accent: '#3b7dd8',
      accentText: '#2a62b0',
      orbRing: 'rgba(243, 246, 249, 0.3)',
      orbRingInner: 'rgba(243, 246, 249, 0.18)',
    },
  },
  {
    id: 'neon',
    name: 'Неон-ночь',
    description: 'Тёмная, с фиолетовым свечением',
    dark: true,
    colors: {
      bg: '#0d0b14',
      surface: '#171425',
      ink: '#f1eefc',
      muted: '#8e88a6',
      line: 'rgba(241, 238, 252, 0.14)',
      accent: '#b56cff',
      accentText: '#c99bff',
      orbRing: 'rgba(23, 20, 37, 0.3)',
      orbRingInner: 'rgba(23, 20, 37, 0.18)',
    },
  },
]

const CSS_VARIABLES: Record<keyof ThemeColors, string> = {
  bg: '--bg',
  surface: '--surface',
  ink: '--ink',
  muted: '--muted',
  line: '--line',
  accent: '--accent',
  accentText: '--accent-text',
  orbRing: '--orb-ring',
  orbRingInner: '--orb-ring-inner',
}

export function isThemeId(value: unknown): value is ThemeId {
  return THEME_IDS.some((id) => id === value)
}

export function applyTheme(id: ThemeId): void {
  const theme = THEMES.find((candidate) => candidate.id === id)
  if (!theme) return

  const root = document.documentElement
  for (const [key, variable] of Object.entries(CSS_VARIABLES) as [keyof ThemeColors, string][]) {
    root.style.setProperty(variable, theme.colors[key])
  }

  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.colors.bg)
  window.wabiDesk?.setWindowBackground(theme.colors.bg)
  applySystemBarsStyle(theme.dark)
}
