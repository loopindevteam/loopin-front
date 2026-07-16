import type { PublicSucursalesResponse, RubrosResponse } from '@loopin/api-contracts';
import { formatStreetAddress } from '@/utils/formatStreetAddress';
import { normalizeSearchText } from '@/utils/normalizeSearchText';

export type CommerceListItemViewModel = {
  id: string;
  sucursalId: number;
  negocioId: number;
  name: string;
  address: string | null;
  phone: string | null;
  imageUrl: string | null;
  color: string | null;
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
        color: normalizeHexColor(sucursal.suc_color),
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

function normalizeImageUrl(value: string | null | undefined) {
  const normalized = normalizeText(value);
  if (!normalized || normalized === 'URL') return null;
  if (!/^https?:\/\//i.test(normalized)) return null;
  return normalized;
}

function normalizeHexColor(value: string | null | undefined) {
  const normalized = normalizeText(value);
  if (!normalized || normalized === '#FFFFF') return null;
  if (!/^#[0-9a-f]{6}$/i.test(normalized)) return null;
  return normalized;
}

function getInitials(value: string) {
  const initials = value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  return initials || 'CO';
}
