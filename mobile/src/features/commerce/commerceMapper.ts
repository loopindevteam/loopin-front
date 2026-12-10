// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-02).
import type { PublicSucursalesResponse, RubrosResponse } from '@loopin/api-contracts';
import { resolveBrandColor } from '@joapozzo/design-tokens';
import { formatStreetAddress } from '@/utils/formatStreetAddress';
import { normalizeSearchText } from '@/utils/normalizeSearchText';
import { getEntityInitials } from '@/utils/entityAvatar';
import { normalizeImageUrl } from '@/utils/imageUrl';

export type CommerceListItemViewModel = {
  id: string;
  sucursalId: number;
  negocioId: number;
  name: string;
  address: string | null;
  phone: string | null;
  imageUrl: string | null;
  /** Always a display-ready color (Loopin fallback or softened brand). */
  color: string;
  lat: number | null;
  lng: number | null;
  rubroId: number;
  rubroName: string;
  initials: string;
  searchText: string;
};

export type RubroFilterViewModel = {
  id: number;
  label: string;
};

export type CommerceScopeFilter = 'all' | 'adhered';

export type CommerceListViewModel = {
  message: string;
  commerces: CommerceListItemViewModel[];
};

export function mapPublicSucursales(
  response: PublicSucursalesResponse
): CommerceListViewModel {
  return {
    message: response.mensaje,
    commerces: response.sucursales.map((sucursal) => {
      const name = normalizeText(sucursal.suc_nom) ?? 'Comercio';
      const address = formatStreetAddress(sucursal.suc_dir);
      const rubroName = normalizeText(sucursal.rub_nom) ?? 'Comercio';

      return {
        id: `${sucursal.neg_id}:${sucursal.suc_id}`,
        sucursalId: sucursal.suc_id,
        negocioId: sucursal.neg_id,
        name,
        address,
        phone: normalizeText(sucursal.suc_cel),
        imageUrl: normalizeImageUrl(sucursal.suc_url_foto),
        color: resolveBrandColor(sucursal.suc_color),
        lat: normalizeCoord(sucursal.suc_lat),
        lng: normalizeCoord(sucursal.suc_lng),
        rubroId: sucursal.rub_id,
        rubroName,
        initials: getInitials(name),
        searchText: normalizeSearchText([name, address, rubroName].filter(Boolean).join(' ')),
      };
    }),
  };
}

export function mapRubros(response: RubrosResponse): RubroFilterViewModel[] {
  return response.rubros
    .map((rubro) => ({
      id: rubro.rub_id,
      label: normalizeText(rubro.rub_nom) ?? 'Rubro',
    }))
    .sort((a, b) => a.label.localeCompare(b.label, 'es'));
}

export function filterCommerces(
  commerces: CommerceListItemViewModel[],
  filters: {
    search?: string;
    rubroId?: number | null;
    scope?: CommerceScopeFilter;
    adheredCommerceIds?: ReadonlySet<string>;
  }
) {
  const search = normalizeSearchText(filters.search ?? '');

  return commerces.filter((commerce) => {
    const matchesSearch = search ? commerce.searchText.includes(search) : true;
    const matchesRubro = filters.rubroId ? commerce.rubroId === filters.rubroId : true;
    const matchesScope =
      filters.scope === 'adhered'
        ? Boolean(filters.adheredCommerceIds?.has(commerce.id))
        : true;
    return matchesSearch && matchesRubro && matchesScope;
  });
}

function normalizeText(value: string | null | undefined) {
  const normalized = value?.trim();
  return normalized ? normalized : null;
}

function normalizeCoord(value: unknown): number | null {
  const parsed = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
  return Number.isFinite(parsed) ? parsed : null;
}

function getInitials(value: string) {
  return getEntityInitials({ name: value, fallback: 'CO' });
}
