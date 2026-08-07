import { ApiClient } from '@/api/client';
import {
  HOME_FEED_LIMIT_PER_SECTION,
  homeFeedResponseSchema,
  type HomeFeedResponse,
} from '@/types/domain/home-feed';

export { HOME_FEED_LIMIT_PER_SECTION };

export class HomeFeedService {
  private api: ApiClient;

  constructor(apiBaseURL?: string) {
    this.api = new ApiClient(apiBaseURL);
  }

  async getHomeFeed(
    limitePorSeccion: number = HOME_FEED_LIMIT_PER_SECTION
  ): Promise<HomeFeedResponse> {
    const params = new URLSearchParams({
      limite_por_seccion: String(limitePorSeccion),
    });
    const data = await this.api.get<unknown>(`/cliente/home/feed?${params.toString()}`);
    return homeFeedResponseSchema.parse(data);
  }
}
