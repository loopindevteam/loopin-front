/** Puerto de `ProductCanje.tsx` (web) — mismo umbral "cerca" (25% del costo). */
const CLOSE_RATIO = 0.25;

export type ProductAffordance = 'ready' | 'close' | 'far';

export function resolveProductAffordance(userPoints: number, productPoints: number): ProductAffordance {
  const alcanza = userPoints >= productPoints;
  if (alcanza) return 'ready';

  const puntosRestantes = Math.max(0, productPoints - userPoints);
  const closeThreshold = Math.max(1, Math.ceil(productPoints * CLOSE_RATIO));
  return puntosRestantes <= closeThreshold ? 'close' : 'far';
}
