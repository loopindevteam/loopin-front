import { usePlanEcosystem } from './usePlanEcosystem';

export function useBusinessStatus() {
  const {
    sucursal,
    planName,
    isSuspended,
    isCompliant,
    publicationState,
    publicationLabel,
    sucColor,
    isLoading,
    sucursalQuery,
    complianceQuery,
  } = usePlanEcosystem();

  return {
    sucursal,
    planName,
    isSuspended,
    isCompliant,
    publicationState,
    publicationLabel,
    sucColor,
    isLoading,
    isError: sucursalQuery.isError || complianceQuery.isError,
  };
}
