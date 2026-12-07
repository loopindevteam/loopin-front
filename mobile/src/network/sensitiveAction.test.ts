import { describe, expect, it } from 'vitest';
import {
  OfflineSensitiveActionError,
  requireOnlineForSensitiveAction,
  SENSITIVE_ACTION_OFFLINE_MESSAGE,
} from './sensitiveAction';

describe('requireOnlineForSensitiveAction', () => {
  it('allows sensitive actions while online', () => {
    expect(() => requireOnlineForSensitiveAction({ isOnline: true })).not.toThrow();
  });

  it('blocks sensitive actions while offline', () => {
    expect(() => requireOnlineForSensitiveAction({ isOnline: false })).toThrow(
      OfflineSensitiveActionError
    );
    expect(() => requireOnlineForSensitiveAction({ isOnline: false })).toThrow(
      SENSITIVE_ACTION_OFFLINE_MESSAGE
    );
  });
});
