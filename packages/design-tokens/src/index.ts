export const colors = {
  background: '#0F1115',
  surface: '#171A21',
  surfaceElevated: '#20242D',
  primary: '#8B5CF6',
  primarySoft: '#31264F',
  text: '#F8FAFC',
  textMuted: '#94A3B8',
  border: '#2D3340',
  success: '#22C55E',
  successSoft: '#143B28',
  warning: '#F59E0B',
  warningSoft: '#3E2F12',
  danger: '#EF4444',
  dangerSoft: '#431D24',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

export const typography = {
  title: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700',
  },
  body: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '400',
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
  },
  button: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '700',
  },
} as const;

export const tokens = {
  colors,
  spacing,
  radius,
  typography,
} as const;
