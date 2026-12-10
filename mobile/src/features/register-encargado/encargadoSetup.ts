// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01, C-02, C-08).
import type { AuthApi, BusinessStatusApi } from '@loopin/api-client';

export type EncargadoSetupStatus = 'none' | 'manager_only' | 'complete';

function hasValidSucId(value: unknown): boolean {
  if (typeof value === 'number' && value > 0) return true;
  if (typeof value === 'string' && /^\d+$/.test(value) && Number(value) > 0) return true;
  return false;
}

function isPopulatedSucursal(sucursal: unknown): boolean {
  if (!sucursal || typeof sucursal !== 'object') return false;
  const record = sucursal as Record<string, unknown>;
  if (hasValidSucId(record.suc_id)) return true;
  return typeof record.suc_nom === 'string' && record.suc_nom.trim().length > 0;
}

export async function getEncargadoSetupStatus(
  authApi: AuthApi,
  businessStatusApi: BusinessStatusApi
): Promise<EncargadoSetupStatus> {
  try {
    const isEncargado = await authApi.validateEncargado();
    if (!isEncargado) return 'none';
  } catch {
    return 'none';
  }

  try {
    const sucursalResponse = await businessStatusApi.getSucursalEncargado();
    if (isPopulatedSucursal(sucursalResponse.sucursal)) {
      return 'complete';
    }
  } catch {
    // fall through to context check
  }

  try {
    const context = await businessStatusApi.getBusinessContext();
    if (hasValidSucId(context.encargado?.suc_id)) {
      return 'complete';
    }
  } catch {
    // manager without business
  }

  return 'manager_only';
}

export function isEncargadoBusinessAlreadyExistsError(error: unknown): boolean {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : typeof error === 'object' &&
            error !== null &&
            'message' in error &&
            typeof (error as { message?: unknown }).message === 'string'
          ? (error as { message: string }).message
          : '';

  const normalized = message.toLowerCase();
  return (
    normalized.includes('ya tiene un negocio') ||
    normalized.includes('negocio asignado') ||
    normalized.includes('negocio existente')
  );
}
