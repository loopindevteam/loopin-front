export function resolveInitPointRedirect(
    initPoint: string | null | undefined
): string | null {
    if (!initPoint || initPoint.trim().length === 0) {
        return null;
    }
    return initPoint;
}
