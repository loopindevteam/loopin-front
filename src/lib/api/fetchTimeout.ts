/** Fail-fast budget for outbound API calls so pages don't hang on a dead backend. */
export const API_FETCH_TIMEOUT_MS = 8_000;

/** Timeout signal, combined with an existing AbortSignal when provided. */
export function apiFetchSignal(
    timeoutMs: number = API_FETCH_TIMEOUT_MS,
    existing?: AbortSignal | null
): AbortSignal {
    const timeoutSignal = AbortSignal.timeout(timeoutMs);
    if (!existing) return timeoutSignal;
    if (typeof AbortSignal.any === 'function') {
        return AbortSignal.any([existing, timeoutSignal]);
    }
    return timeoutSignal;
}
