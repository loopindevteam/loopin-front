// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01).
import type {
  HomeFeedProductItem,
  HomeFeedPromotionItem,
  HomeFeedResponse,
  HomeFeedSection,
} from '@loopin/api-contracts';
import { formatApiDateFriendly } from '@/utils/formatApiDateFriendly';
import type { ProductListItemViewModel, PromotionListItemViewModel } from '@/features/commerce/commerceDetailMapper';
import { normalizeImageUrl } from '@/utils/imageUrl';

export type HomeFeedProductViewModel = ProductListItemViewModel & {
  userPoints: number | null;
  canRedeem: boolean;
  pointsShortfall: number | null;
};

export type HomeFeedPromotionViewModel = PromotionListItemViewModel;

export type HomeFeedProductSectionViewModel = {
  id: string;
  title: string;
  scope: 'adheridos' | 'no_adheridos';
  tipo: 'productos';
  products: HomeFeedProductViewModel[];
};

export type HomeFeedPromotionSectionViewModel = {
  id: string;
  title: string;
  scope: 'adheridos' | 'no_adheridos';
  tipo: 'promociones';
  promotions: HomeFeedPromotionViewModel[];
};

export type HomeFeedSectionViewModel =
  | HomeFeedProductSectionViewModel
  | HomeFeedPromotionSectionViewModel;

export type HomeFeedViewModel = {
  adhesionesCount: number;
  message: string;
  sections: HomeFeedSectionViewModel[];
};

function normalizeText(value: string | null | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function mapFeedProduct(item: HomeFeedProductItem): HomeFeedProductViewModel {
  return {
    id: String(item.pro_id),
    name: item.pro_nom.trim(),
    points: item.pro_puntos_canje,
    available: item.can_redeem ? 1 : 0,
    imageUrl: normalizeImageUrl(item.pro_url_foto),
    category: null,
    type: null,
    terms: null,
    negocioId: item.neg_id,
    sucursalId: item.suc_id,
    branchName: normalizeText(item.suc_nom),
    userPoints: item.puntos_usuario ?? null,
    canRedeem: item.can_redeem,
    pointsShortfall: item.puntos_faltan ?? null,
  };
}

function mapFeedPromotion(item: HomeFeedPromotionItem): HomeFeedPromotionViewModel {
  const code = item.cod_prom_publico.trim().toUpperCase();
  const title =
    normalizeText(item.cod_prom_nom) ??
    normalizeText(item.cod_prom_desc) ??
    code;

  return {
    id: `${item.neg_id}:${item.suc_id}:${code}`,
    code,
    title,
    imageUrl: normalizeImageUrl(item.pro_url_foto),
    expiresAt: formatApiDateFriendly(
      item.cod_prom_fecha_expiracion == null
        ? null
        : String(item.cod_prom_fecha_expiracion)
    ),
    remainingUses: item.cod_prom_uso_max,
    status: null,
    terms: normalizeText(item.cod_prom_tyc),
    negocioId: item.neg_id,
    sucursalId: item.suc_id,
    branchName: normalizeText(item.suc_nom),
  };
}

function mapSection(section: HomeFeedSection): HomeFeedSectionViewModel | null {
  if (section.tipo === 'promociones') {
    if (section.items.length === 0) return null;
    return {
      id: section.id,
      title: section.titulo,
      scope: section.scope,
      tipo: 'promociones',
      promotions: section.items.map(mapFeedPromotion),
    };
  }

  if (section.items.length === 0) return null;
  return {
    id: section.id,
    title: section.titulo,
    scope: section.scope,
    tipo: 'productos',
    products: section.items.map(mapFeedProduct),
  };
}

export function mapHomeFeed(response: HomeFeedResponse): HomeFeedViewModel {
  return {
    adhesionesCount: response.adhesiones_count,
    message: response.mensaje,
    sections: response.secciones
      .map(mapSection)
      .filter((section): section is HomeFeedSectionViewModel => section != null),
  };
}
