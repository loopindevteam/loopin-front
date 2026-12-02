/** Últimos 3 dígitos visibles; el resto (mín. 4 asteriscos si el valor es corto) enmascarado. */
export function maskDni(dni: string | number | null | undefined): string {
  const value = String(dni ?? '').replace(/\D/g, '');
  if (!value) return '';
  const visible = value.slice(-3);
  const hiddenCount = Math.max(4, value.length - visible.length);
  return `${'*'.repeat(hiddenCount)}${visible}`;
}
