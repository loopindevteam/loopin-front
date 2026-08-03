// Lógica pura, sin ninguna importación de react-native, para que se pueda
// testear sin arrastrar el parseo de todo el paquete (ver
// useResponsiveColumns.test.ts — importar el hook completo desde el test
// rompe el test runner de este proyecto, que no soporta la sintaxis Flow
// del index de react-native).
//
// Umbrales de MOBILE.md §7.2 (ancho lógico, no modelo de dispositivo):
// Mobile 768 / Tablet 1024.
const TABLET_MIN_WIDTH = 768;
const WIDE_TABLET_MIN_WIDTH = 1024;

export type ResponsiveColumnsResult = {
  /** true desde 768px lógicos — layout de grilla en vez de rail horizontal. */
  isWideScreen: boolean;
  /** 1 en teléfono (rail horizontal), 2 desde 768px, 3 desde 1024px. */
  columns: 1 | 2 | 3;
};

export function resolveResponsiveColumns(width: number): ResponsiveColumnsResult {
  if (width >= WIDE_TABLET_MIN_WIDTH) {
    return { isWideScreen: true, columns: 3 };
  }
  if (width >= TABLET_MIN_WIDTH) {
    return { isWideScreen: true, columns: 2 };
  }
  return { isWideScreen: false, columns: 1 };
}
