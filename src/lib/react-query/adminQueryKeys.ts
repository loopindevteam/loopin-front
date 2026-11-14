export const adminQueryKeys = {
    root: ['admin'] as const,
    dashboard: {
        root: ['admin', 'dashboard'] as const,
        filtros: (params?: Record<string, unknown>) =>
            params
                ? (['admin', 'dashboard', 'filtros', params] as const)
                : (['admin', 'dashboard', 'filtros'] as const),
        resumen: (params?: Record<string, unknown>) =>
            params
                ? (['admin', 'dashboard', 'resumen', params] as const)
                : (['admin', 'dashboard', 'resumen'] as const),
        compras: (params?: Record<string, unknown>) =>
            params
                ? (['admin', 'dashboard', 'compras', params] as const)
                : (['admin', 'dashboard', 'compras'] as const),
        canjes: (params?: Record<string, unknown>) =>
            params
                ? (['admin', 'dashboard', 'canjes', params] as const)
                : (['admin', 'dashboard', 'canjes'] as const),
        crecimiento: (params?: Record<string, unknown>) =>
            params
                ? (['admin', 'dashboard', 'crecimiento', params] as const)
                : (['admin', 'dashboard', 'crecimiento'] as const),
        operaciones: (params?: Record<string, unknown>) =>
            params
                ? (['admin', 'dashboard', 'operaciones', params] as const)
                : (['admin', 'dashboard', 'operaciones'] as const),
    },
    billing: {
        root: ['admin', 'billing'] as const,
        complianceRefresh: () => ['admin', 'billing', 'compliance-refresh'] as const,
        sucursales: (params?: Record<string, unknown>) =>
            params
                ? (['admin', 'billing', 'sucursales', params] as const)
                : (['admin', 'billing', 'sucursales'] as const),
        suscripciones: (params?: Record<string, unknown>) =>
            params
                ? (['admin', 'billing', 'suscripciones', params] as const)
                : (['admin', 'billing', 'suscripciones'] as const),
        suscripcionDetalle: (susId: number) =>
            ['admin', 'billing', 'suscripciones', susId] as const,
        suscripcionPagos: (susId: number, params?: Record<string, unknown>) =>
            params
                ? (['admin', 'billing', 'suscripciones', susId, 'pagos', params] as const)
                : (['admin', 'billing', 'suscripciones', susId, 'pagos'] as const),
    },
} as const;
