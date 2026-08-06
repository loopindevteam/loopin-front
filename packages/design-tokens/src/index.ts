// GENERADO por loopin-design-system/scripts/build-tokens.mjs — no editar a mano.
// Fuente: foundations/tokens.json (flavor: web).
// Para cambiar un valor, editar tokens.json y volver a correr el script.

export {
  LOOPIN_BRAND_COLOR,
  isNeutralBrandColor,
  parseBrandHex,
  resolveBrandColor,
} from './resolveBrandColor';

export const colors = {
  background: '#f9f9f9',
  surface: '#ffffff',
  surfaceElevated: '#f4f4f4',
  primary: '#7b61ff',
  brand: '#7b61ff',
  primarySoft: '#e8e4ff',
  text: '#2a2727',
  textMuted: '#7c7874',
  border: '#d0d0d0',
  success: '#23d691',
  successSoft: '#d1fae5',
  warning: '#f59e0b',
  warningSoft: '#fef3c7',
  danger: '#d41818',
  dangerSoft: '#fee2e2',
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
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  pill: 999,
} as const;

export const typography = {
  title: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 20,
    lineHeight: 25,
    fontWeight: '600',
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400',
  },
  bodyMedium: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500',
  },
  caption: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '400',
  },
  captionMedium: {
    fontSize: 12,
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
