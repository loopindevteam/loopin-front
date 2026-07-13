import { ApiClient, ClienteApi } from '@loopin/api-client';
import { env } from '@/config/env';

export type MobileTokenProvider = () => Promise<string | null>;

export function createMobileApiClient(getToken: MobileTokenProvider) {
  return new ApiClient({
    baseUrl: env.apiBaseUrl,
    getToken,
  });
}

export function createClienteApi(getToken: MobileTokenProvider) {
  return new ClienteApi(createMobileApiClient(getToken));
}
