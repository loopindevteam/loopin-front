/** Montos del dashboard — mismo patrón que ventas (`$` + es-AR). */
export function formatDashboardMoney(
    value: number,
    opts?: { maximumFractionDigits?: number; minimumFractionDigits?: number }
): string {
    const maximumFractionDigits = opts?.maximumFractionDigits ?? 0;
    const minimumFractionDigits = opts?.minimumFractionDigits ?? 0;
    return `$${Number(value || 0).toLocaleString("es-AR", {
        maximumFractionDigits,
        minimumFractionDigits,
    })}`;
}
