export const businessQueryKeys = {
    business: {
        root: ['business'] as const,
        context: () => ['business', 'context'] as const,
        compliance: () => ['business', 'compliance'] as const,
        rubros: () => ['business', 'lookups', 'rubros'] as const,
        localidades: () => ['business', 'lookups', 'localidades'] as const,
        provincias: () => ['business', 'lookups', 'provincias'] as const,
    },
    billing: {
        root: ['billing'] as const,
        plans: () => ['billing', 'plans'] as const,
        subscription: () => ['billing', 'subscription'] as const,
    },
    staff: {
        root: () => ['staff'] as const,
        profile: () => ['staff', 'profile'] as const,
        list: () => ['staff', 'list'] as const,
    },
    publication: {
        root: ['publication'] as const,
        requests: (params?: Record<string, unknown>) =>
            params
                ? (['publication', 'requests', params] as const)
                : (['publication', 'requests'] as const),
        requestDetail: (id: number) =>
            ['publication', 'request', id] as const,
        product: (id: number) => ['publication', 'product', id] as const,
    },
    cupones: {
        root: ['cupones'] as const,
        cumpleanosConfig: () => ['cupones', 'cumpleanos-config'] as const,
    },
} as const;

