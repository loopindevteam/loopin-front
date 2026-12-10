// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01, A-02).
import {
  ApiClient,
  AuthApi,
  BusinessStatusApi,
  CanjeApi,
  ClienteApi,
  CommerceApi,
  CredentialsApi,
  CuponApi,
  DashboardApi,
  EncargadoClienteApi,
  EncargadoProductoApi,
  EncargadoRegisterApi,
  HistoryApi,
  LookupsApi,
  PublicationApi,
  StaffApi,
  VentaApi,
} from '@loopin/api-client';
import { env } from '@/config/env';

export type MobileTokenProvider = () => Promise<string | null>;

export function createMobileApiClient(getToken: MobileTokenProvider) {
  return new ApiClient({
    baseUrl: env.apiBaseUrl,
    getToken,
  });
}

export function createAuthApi(getToken: MobileTokenProvider) {
  return new AuthApi(createMobileApiClient(getToken));
}

export function createClienteApi(getToken: MobileTokenProvider) {
  return new ClienteApi(createMobileApiClient(getToken));
}

export function createStaffApi(getToken: MobileTokenProvider) {
  return new StaffApi(createMobileApiClient(getToken));
}

export function createEncargadoProductoApi(getToken: MobileTokenProvider) {
  return new EncargadoProductoApi(createMobileApiClient(getToken));
}

export function createEncargadoClienteApi(getToken: MobileTokenProvider) {
  return new EncargadoClienteApi(createMobileApiClient(getToken));
}

export function createCanjeApi(getToken: MobileTokenProvider) {
  return new CanjeApi(createMobileApiClient(getToken));
}

export function createCuponApi(getToken: MobileTokenProvider) {
  return new CuponApi(createMobileApiClient(getToken));
}

export function createVentaApi(getToken: MobileTokenProvider) {
  return new VentaApi(createMobileApiClient(getToken));
}

export function createDashboardApi(getToken: MobileTokenProvider) {
  return new DashboardApi(createMobileApiClient(getToken));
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

export function createBusinessStatusApi(getToken: MobileTokenProvider) {
  return new BusinessStatusApi(createMobileApiClient(getToken));
}

export function createEncargadoRegisterApi(getToken: MobileTokenProvider) {
  return new EncargadoRegisterApi(createMobileApiClient(getToken));
}

export function createPublicationApi(getToken: MobileTokenProvider) {
  return new PublicationApi(createMobileApiClient(getToken));
}
