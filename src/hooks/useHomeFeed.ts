'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { HomeFeedService } from '@/api/endpoints/home-feed';
import { useInitialData } from '@/lib/client/InitialDataContext';
import { HOME_FEED_LIMIT_PER_SECTION } from '@/types/domain/home-feed';

export const HOME_FEED_QUERY_KEY = ['cliente', 'home-feed'] as const;

/** Short local window — backend never caches this response. */
const STALE_HOME_FEED = 30 * 1000;

const URI_API = process.env.NEXT_PUBLIC_API_BASE_URL || '';

/**
 * `GET /cliente/home/feed`: 5 sections always returned in a fixed order.
 * On 500/429 expose `hasFatalError` so callers show a single retry UI —
 * never fake five empty sections.
 */
export function useHomeFeed() {
  const initial = useInitialData()?.homeFeed;
  const service = useMemo(() => new HomeFeedService(URI_API), []);

  const query = useQuery({
    queryKey: HOME_FEED_QUERY_KEY,
    queryFn: () => service.getHomeFeed(HOME_FEED_LIMIT_PER_SECTION),
    initialData: initial ?? undefined,
    // If SSR failed (null), force an immediate client fetch so retry UI can resolve.
    enabled: true,
    staleTime: initial ? STALE_HOME_FEED : 0,
  });

  return {
    ...query,
    sections: query.data?.secciones ?? [],
    adhesionesCount: query.data?.adhesiones_count ?? 0,
    isInitialLoading: query.isLoading && !query.data,
    hasFatalError: Boolean(query.error) && !query.data,
    errorMessage:
      query.error instanceof Error
        ? query.error.message
        : query.error
          ? 'No pudimos cargar tu inicio. Reintentá en unos minutos.'
          : null,
  };
}
