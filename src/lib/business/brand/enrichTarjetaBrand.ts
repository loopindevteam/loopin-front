import type { Sucursal } from '@/types/sucursal';
import { isNeutralBrandColor, parseBrandHex } from './resolveBrandColor';

type BrandColorSource = {
  suc_id: number;
  neg_id: number;
  suc_color?: string | null;
  suc_url_foto?: string | null;
  suc_nom?: string | null;
};

/**
 * Prefiere un color de marca usable (no blanco/negro/vacío).
 * `/tarjetas` a menudo no manda `suc_color`; hay que completar desde sucursales.
 */
export function pickCommerceBrandColor(
  primary?: string | null,
  fallback?: string | null
): string | null {
  if (!isNeutralBrandColor(primary)) {
    return parseBrandHex(primary) ?? primary ?? null;
  }
  if (!isNeutralBrandColor(fallback)) {
    return parseBrandHex(fallback) ?? fallback ?? null;
  }
  return parseBrandHex(primary) ?? parseBrandHex(fallback) ?? primary ?? fallback ?? null;
}

/** Completa color/foto/nombre de tarjeta desde la sucursal (front-only; el API de tarjetas no siempre los trae). */
export function enrichTarjetaBrandFields<T extends BrandColorSource>(
  tarjeta: T,
  sucursal?: Pick<Sucursal, 'suc_color' | 'suc_url_foto' | 'suc_nom'> | null
): T {
  if (!sucursal) return tarjeta;

  const suc_color = pickCommerceBrandColor(tarjeta.suc_color, sucursal.suc_color) ?? undefined;
  const suc_url_foto = tarjeta.suc_url_foto || sucursal.suc_url_foto || undefined;
  const suc_nom = tarjeta.suc_nom || sucursal.suc_nom || undefined;

  if (
    suc_color === tarjeta.suc_color &&
    suc_url_foto === tarjeta.suc_url_foto &&
    suc_nom === tarjeta.suc_nom
  ) {
    return tarjeta;
  }

  return {
    ...tarjeta,
    ...(suc_color !== undefined ? { suc_color } : {}),
    ...(suc_url_foto !== undefined ? { suc_url_foto } : {}),
    ...(suc_nom !== undefined ? { suc_nom } : {}),
  };
}
