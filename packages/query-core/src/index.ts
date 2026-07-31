export const mobileQueryKeys = {
  auth: {
    clienteValidation: () => ['mobile', 'auth', 'cliente-validation'] as const,
    profile: () => ['mobile', 'auth', 'profile'] as const,
  },
  cliente: {
    home: () => ['mobile', 'cliente', 'home'] as const,
    birthdayCoupons: () => ['mobile', 'cliente', 'birthday-coupons'] as const,
    coupons: (status: 1 | 2) => ['mobile', 'cliente', 'coupons', status] as const,
    credentials: () => ['mobile', 'cliente', 'credentials'] as const,
    cardHistory: (cardId: number) => ['mobile', 'cliente', 'credentials', cardId, 'history'] as const,
    redemptionHistory: () => ['mobile', 'cliente', 'redemptions', 'history'] as const,
  },
  commerce: {
    list: (filters?: unknown) => ['mobile', 'commerce', 'list', filters ?? null] as const,
    detail: (id: string | number) => ['mobile', 'commerce', 'detail', id] as const,
    products: (id: string | number) => ['mobile', 'commerce', 'products', id] as const,
    promotions: (id: string | number) => ['mobile', 'commerce', 'promotions', id] as const,
    /** Infinite-query key for `GET /productos` (page size in key; cursor in pageParam). */
    publicProducts: (limite?: number) =>
      ['mobile', 'commerce', 'public-products', 'infinite', limite ?? null] as const,
    publicPromotions: (limite?: number) =>
      ['mobile', 'commerce', 'public-promotions', limite ?? null] as const,
  },
  lookups: {
    rubros: () => ['mobile', 'lookups', 'rubros'] as const,
    provincias: () => ['mobile', 'lookups', 'provincias'] as const,
    localidades: () => ['mobile', 'lookups', 'localidades'] as const,
  },
};

export const mobileStaleTime = {
  lookups: 1000 * 60 * 60,
  commerceList: 1000 * 60 * 15,
  commerceDetail: 1000 * 60 * 10,
  publicProducts: 1000 * 60 * 10,
  publicPromotions: 1000 * 60 * 3,
  coupons: 1000 * 60 * 3,
  profile: 1000 * 60 * 5,
  credentials: 1000 * 45,
  history: 1000 * 45,
};
