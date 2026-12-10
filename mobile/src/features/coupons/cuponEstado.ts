// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01).
import { CODIGO_ESTADO } from '@loopin/api-contracts';
import type { AppIconName } from '@/components/ui';

export type CuponEstadoOption = {
  id: number;
  label: string;
  icon: AppIconName;
  description: string;
};

const ESTADO_ACTIVO: CuponEstadoOption = {
  id: CODIGO_ESTADO.ACTIVO,
  label: 'Activo',
  icon: 'checkmark-circle-outline',
  description: 'Disponible para canjear',
};

const ESTADO_PAUSADO: CuponEstadoOption = {
  id: CODIGO_ESTADO.PAUSADO,
  label: 'Pausado',
  icon: 'pause-circle-outline',
  description: 'Temporalmente deshabilitado',
};

const ESTADO_CANCELADO: CuponEstadoOption = {
  id: CODIGO_ESTADO.CANCELADO,
  label: 'Cancelado',
  icon: 'close-circle-outline',
  description: 'No se puede volver a usar',
};

/** Transiciones permitidas (paridad web `UpdateEstadoCuponModal`). */
export function getValidEstadoTargets(estCodId: number): CuponEstadoOption[] {
  switch (estCodId) {
    case CODIGO_ESTADO.ACTIVO:
      return [ESTADO_PAUSADO, ESTADO_CANCELADO];
    case CODIGO_ESTADO.PAUSADO:
      return [ESTADO_ACTIVO, ESTADO_CANCELADO];
    default:
      return [];
  }
}

export function canChangeCuponEstado(estCodId: number | undefined): boolean {
  if (estCodId == null) return false;
  return getValidEstadoTargets(estCodId).length > 0;
}

export function getEstadoOptionById(id: number): CuponEstadoOption | undefined {
  return [ESTADO_ACTIVO, ESTADO_PAUSADO, ESTADO_CANCELADO].find((item) => item.id === id);
}

export function isCuponEstadoActivo(estCodId: number | undefined): boolean {
  return estCodId === CODIGO_ESTADO.ACTIVO;
}
