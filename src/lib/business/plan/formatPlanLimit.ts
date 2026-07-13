export function formatPlanLimit(value: number | null | undefined): string {
    if (value === null || value === undefined) {
        return 'Ilimitado';
    }
    if (value === 0) {
        return 'No incluido';
    }
    return String(value);
}
