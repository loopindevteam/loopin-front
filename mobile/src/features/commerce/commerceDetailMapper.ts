import type {
  PublicProductsBySucursalResponse,
  PublicPromotionsBySucursalResponse,
} from '@loopin/api-contracts';

export type ProductListItemViewModel = {
  id: string;
  name: string;
  points: number;
  available: number;
  imageUrl: string | null;
  category: string | null;
  type: string | null;
  terms: string | null;
};

export type PromotionListItemViewModel = {
  id: string;
  code: string;
  title: string;
  imageUrl: string | null;
  expiresAt: string | null;
  remainingUses: number;
  status: string | null;
  terms: string | null;
};

export function mapSucursalProducts(response: PublicProductsBySucursalResponse) {
  return {
    message: response.mensaje,
    products: response.productos.map((product): ProductListItemViewModel => ({
      id: String(product.pro_id),
      name: product.pro_nom.trim(),
      points: product.pro_puntos_canje,
      available: product.pro_cantidad_disp,
      imageUrl: normalizeImageUrl(product.pro_url_foto),
      category: normalizeText(product.cat_tip_nom),
      type: normalizeText(product.pro_tip_nom),
      terms: normalizeText(product.pro_tyc),
    })),
  };
}

export function mapSucursalPromotions(response: PublicPromotionsBySucursalResponse) {
  return {
    message: response.mensaje,
    promotions: response.codigos_promocionales.map((promotion): PromotionListItemViewModel => {
      const code = promotion.cod_prom_publico.trim().toUpperCase();

      return {
        id: code,
        code,
        title: promotion.pro_nom.trim(),
        imageUrl: normalizeImageUrl(promotion.pro_url_foto),
        expiresAt: formatDate(promotion.cod_prom_fecha_expiracion),
        remainingUses: promotion.cod_prom_uso_max,
        status: normalizeText(promotion.est_cod_nom),
        terms: normalizeText(promotion.cod_prom_tyc) ?? normalizeText(promotion.pro_tyc),
      };
    }),
  };
}

function normalizeText(value: string | null | undefined) {
  const normalized = value?.trim();
  return normalized ? normalized : null;
}

function normalizeImageUrl(value: string | null | undefined) {
  const normalized = normalizeText(value);
  if (!normalized || normalized === 'URL') return null;
  if (!/^https?:\/\//i.test(normalized)) return null;
  return normalized;
}

function formatDate(value: string | null | undefined) {
  const normalized = normalizeText(value);
  if (!normalized) return null;

  const dateOnly = normalized.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (dateOnly) {
    const [, year, month, day] = dateOnly;
    return `${day}/${month}/${year}`;
  }

  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return normalized;

  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}
