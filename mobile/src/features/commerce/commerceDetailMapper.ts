import type {
  PublicProductsBySucursalResponse,
  PublicProductsResponse,
  PublicPromotionsBySucursalResponse,
} from '@loopin/api-contracts';
import { formatApiDateFriendly } from '@/utils/formatApiDateFriendly';

export type ProductListItemViewModel = {
  id: string;
  name: string;
  points: number;
  available: number;
  imageUrl: string | null;
  category: string | null;
  type: string | null;
  terms: string | null;
  negocioId: number;
  sucursalId: number;
  branchName: string | null;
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
  negocioId: number | null;
  sucursalId: number | null;
  branchName: string | null;
};

export function mapSucursalProducts(
  response: PublicProductsBySucursalResponse | PublicProductsResponse
) {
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
      negocioId: product.neg_id,
      sucursalId: product.suc_id,
      branchName: normalizeText(product.suc_nom),
    })),
  };
}

export function mapSucursalPromotions(response: PublicPromotionsBySucursalResponse) {
  return {
    message: response.mensaje,
    promotions: response.codigos_promocionales.map((promotion): PromotionListItemViewModel => {
      const code = promotion.cod_prom_publico.trim().toUpperCase();
      const negocioId = promotion.neg_id ?? null;
      const sucursalId = promotion.suc_id ?? null;
      const id =
        negocioId != null && sucursalId != null
          ? `${negocioId}:${sucursalId}:${code}`
          : code;

      return {
        id,
        code,
        title: promotion.pro_nom.trim(),
        imageUrl: normalizeImageUrl(promotion.pro_url_foto),
        expiresAt: formatApiDateFriendly(promotion.cod_prom_fecha_expiracion),
        remainingUses: promotion.cod_prom_uso_max,
        status: normalizeText(promotion.est_cod_nom),
        terms: normalizeText(promotion.cod_prom_tyc) ?? normalizeText(promotion.pro_tyc),
        negocioId,
        sucursalId,
        branchName: normalizeText(promotion.suc_nom),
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
