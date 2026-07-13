let refreshInFlight: Promise<unknown> | null = null;

/** Evita refrescos de sesión / Firebase en paralelo (loop de POST /api/auth/session). */
export function runSessionRefreshMutex<T>(operation: () => Promise<T>): Promise<T> {
    if (refreshInFlight) {
        return refreshInFlight as Promise<T>;
    }

    const promise = operation().finally(() => {
        refreshInFlight = null;
    });

    refreshInFlight = promise;
    return promise;
}
