import { ApiClient, ClienteApi, CommerceApi, CredentialsApi, HistoryApi, LookupsApi } from '@loopin/api-client';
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

export function createCommerceApi(getToken: MobileTokenProvider) {
  return new CommerceApi(createMobileApiClient(getToken));
}

export function createCredentialsApi(getToken: MobileTokenProvider) {
  return new CredentialsApi(createMobileApiClient(getToken));
}

export function createHistoryApi(getToken: MobileTokenProvider) {
  return new HistoryApi(createMobileApiClient(getToken));
}

export function createLookupsApi(getToken: MobileTokenProvider) {
  return new LookupsApi(createMobileApiClient(getToken));
}
