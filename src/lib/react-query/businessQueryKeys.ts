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
        requests: () => ['publication', 'requests'] as const,
        product: (id: number) => ['publication', 'product', id] as const,
    },
} as const;

