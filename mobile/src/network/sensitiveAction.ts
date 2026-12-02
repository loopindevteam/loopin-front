import type { NetworkStatus } from './useNetworkStatus';

export const SENSITIVE_ACTION_OFFLINE_MESSAGE =
  'Necesitás conexión para realizar esta acción.';

export class OfflineSensitiveActionError extends Error {
  constructor(message = SENSITIVE_ACTION_OFFLINE_MESSAGE) {
    super(message);
    this.name = 'OfflineSensitiveActionError';
  }
}

export function requireOnlineForSensitiveAction(status: Pick<NetworkStatus, 'isOnline'>) {
  if (!status.isOnline) {
    throw new OfflineSensitiveActionError();
  }
}
