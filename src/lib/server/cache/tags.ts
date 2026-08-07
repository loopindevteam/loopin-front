export const CACHE_TAGS = {
    promociones: 'promociones',
    productos: 'productos',
    cupones: 'cupones',
    cuponesCliente: 'cupones-cliente',
    ventas: 'ventas',
    canjes: 'canjes',
    canjesPromocion: 'canjes-promocion',
    canjesPuntos: 'canjes-puntos',
    canjesCliente: 'canjes-cliente',
    clientes: 'clientes',
    dashboard: 'dashboard',
    sucursales: 'sucursales',
    sucursalesCliente: 'sucursales-cliente',
    tarjetas: 'tarjetas',
    /** `GET /cliente/home/feed` — invalidate after coupon generate / tarjeta create. */
    homeFeed: 'home-feed',
    rubros: 'rubros',

    historialTarjeta: (id: number) => `historial-tarjeta-${id}`,
    perfil: (userId: string) => `perfil-${userId}`,
    businessContext: 'business-context',
    billingPlans: 'billing-plans',
    billingSubscription: 'billing-subscription',
    businessCompliance: 'business-compliance',
    publicationRequests: 'publication-requests',
    staff: 'staff',
    productosPage: (page: number, search: string) =>
        `productos-page-${page}-${search || 'all'}`,
    dashboardDates: (from: string, to: string) => `dashboard-dates-${from}-${to}`,
} as const;

/** Alineado con STALE_CATALOG (15 min) */
export const REVALIDATE_CATALOG = 900;

/** Alineado con STALE_DASHBOARD_DATES (2 min) */
export const REVALIDATE_DASHBOARD = 120;

/** Alineado con STALE_STATIC (30 min) */
export const REVALIDATE_STATIC = 1800;
