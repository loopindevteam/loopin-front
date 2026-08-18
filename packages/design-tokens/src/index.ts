// GENERADO por loopin-design-system/scripts/build-tokens.mjs — no editar a mano.
// Fuente: foundations/tokens.json (flavor: mobile).
// Para cambiar un valor, editar tokens.json y volver a correr el script.

export {
  LOOPIN_BRAND_COLOR,
  isNeutralBrandColor,
  parseBrandHex,
  resolveBrandColor,
} from './resolveBrandColor';

export const colors = {
  background: '#F8F7FB',
  surface: '#FFFFFF',
  surfaceElevated: '#F1EFF6',
  primary: '#6847F1',
  brand: '#6847F1',
  primarySoft: '#F5F2FF',
  text: '#1B1820',
  textMuted: '#726B7A',
  border: '#E5E1EB',
  success: '#167A56',
  successSoft: '#ECFBF5',
  warning: '#7A4D00',
  warningSoft: '#FFF8E7',
  danger: '#BA2744',
  dangerSoft: '#FFF1F3',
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
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 21,
    fontWeight: '600',
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },
  bodyMedium: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  caption: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '400',
  },
  captionMedium: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '600',
  },
  button: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
  },
} as const;

export const tokens = {
  colors,
  spacing,
  radius,
  typography,
} as const;
