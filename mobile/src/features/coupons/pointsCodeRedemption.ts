// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-02, D-11).
import type { QueryClient } from '@tanstack/react-query';
import { mobileQueryKeys } from '@loopin/query-core';

export function normalizePointsCodeInput(code: string) {
  return code.trim().toUpperCase();
}

export function validatePointsCodeInput(code: string) {
  const normalized = normalizePointsCodeInput(code);
  if (!normalized) {
    return {
      ok: false as const,
      error: 'Ingresá el código de puntos.',
    };
  }

  return {
    ok: true as const,
    code: normalized,
  };
}

export function buildRedeemPointsCodeRequest(code: string) {
  return {
    cod_pun_publico: normalizePointsCodeInput(code),
  };
}

export function invalidateRedeemedPointsCodeQueries(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: mobileQueryKeys.cliente.credentials() }),
    queryClient.invalidateQueries({ queryKey: mobileQueryKeys.cliente.redemptionHistory() }),
  ]);
}
