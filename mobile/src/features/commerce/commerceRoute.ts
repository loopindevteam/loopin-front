export type CommerceRouteParams = {
  negocioId: number;
  sucursalId: number;
};

export function buildCommerceRouteId(params: CommerceRouteParams) {
  return `${params.negocioId}-${params.sucursalId}`;
}

export function parseCommerceRouteId(value: string | string[] | undefined): CommerceRouteParams | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return null;

  const [negocioIdRaw, sucursalIdRaw] = raw.split('-');
  const negocioId = Number(negocioIdRaw);
  const sucursalId = Number(sucursalIdRaw);

  if (!Number.isInteger(negocioId) || !Number.isInteger(sucursalId)) {
    return null;
  }

  return { negocioId, sucursalId };
}
