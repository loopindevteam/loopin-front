import {
  HOME_FEED_LIMIT_PER_SECTION,
  homeFeedResponseSchema,
  type HomeFeedResponse,
} from '@/types/domain/home-feed';
import { serverFetch } from '@/lib/server/api/serverFetch';
import { CACHE_TAGS } from '@/lib/server/cache/tags';

/**
 * Single-call personalized home feed.
 * Backend: `GET /cliente/home/feed?limite_por_seccion=`
 * Always returns 5 sections in a fixed order; empty ones keep `items: []`.
 */
export async function getHomeFeed(
  token: string,
  limitePorSeccion: number = HOME_FEED_LIMIT_PER_SECTION
): Promise<HomeFeedResponse> {
  const params = new URLSearchParams({
    limite_por_seccion: String(limitePorSeccion),
  });

  const data = await serverFetch<unknown>(`/cliente/home/feed?${params.toString()}`, {
    token,
    tags: [CACHE_TAGS.homeFeed],
    // Contract: backend never caches; keep a short local window (30s).
    revalidate: 30,
  });

  return homeFeedResponseSchema.parse(data);
}

export { HOME_FEED_LIMIT_PER_SECTION };
