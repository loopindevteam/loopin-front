// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01).
import type { PlanLimitCode } from '@loopin/api-contracts';
import { usePlanEcosystem } from './usePlanEcosystem';

export function usePlanLimitGate(code: PlanLimitCode) {
  const { getLimitGate } = usePlanEcosystem();
  return getLimitGate(code);
}
