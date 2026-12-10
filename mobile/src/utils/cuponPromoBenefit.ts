// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01).
import type { CodigoPromocional } from '@loopin/api-contracts';

export function getCuponPromoBenefit(cupon: Pick<CodigoPromocional, 'cod_prom_desc' | 'cod_prom_nom'>): string {
  const desc = cupon.cod_prom_desc?.trim();
  if (desc) return desc;
  return cupon.cod_prom_nom;
}
