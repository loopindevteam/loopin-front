export const colors = {
  background: '#F9F9F9',
  surface: '#FFFFFF',
  surfaceElevated: '#F4F4F4',
  primary: '#7B61FF',
  primarySoft: '#E8E4FF',
  text: '#2A2727',
  textMuted: '#6C6C6C',
  border: '#D0D0D0',
  success: '#23D691',
  successSoft: '#D1FAE5',
  warning: '#F59E0B',
  warningSoft: '#FEF3C7',
  danger: '#D41818',
  dangerSoft: '#FEE2E2',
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
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '600',
  },
  body: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '400',
  },
  bodyMedium: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '500',
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
  },
  captionMedium: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  button: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '600',
  },
} as const;

export const tokens = {
  colors,
  spacing,
  radius,
  typography,
} as const;
