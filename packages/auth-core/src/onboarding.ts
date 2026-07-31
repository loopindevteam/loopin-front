export function isIncompleteClienteOnboardingReason(reason: string | null | undefined): boolean {
  const normalized = (reason ?? '').toLowerCase();
  if (isAccountInactiveReason(reason)) return false;
  return (
    normalized.includes('no tiene rol cliente') ||
    normalized.includes('no tiene perfil cliente') ||
    normalized.includes('completá tu perfil') ||
    normalized.includes('completa tu perfil') ||
    normalized.includes('usuario no encontrado')
  );
}

export function isAccountInactiveReason(reason: string | null | undefined): boolean {
  const normalized = (reason ?? '').toLowerCase();
  return (
    normalized.includes('desactivad') ||
    normalized.includes('dada de baja') ||
    normalized.includes('dado de baja') ||
    normalized.includes('account_inactive') ||
    normalized.includes('reactivar')
  );
}

export function isEmailNotVerifiedReason(reason: string | null | undefined): boolean {
  const normalized = (reason ?? '').toLowerCase();
  return (
    (normalized.includes('correo') || normalized.includes('email')) &&
    normalized.includes('verificado')
  );
}
