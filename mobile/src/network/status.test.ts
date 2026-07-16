import { describe, expect, it } from 'vitest';
import { mapNetInfoState } from './status';

describe('mapNetInfoState', () => {
  it('maps reachable connection as online', () => {
    expect(
      mapNetInfoState({ isConnected: true, isInternetReachable: true })
    ).toEqual({
      isOnline: true,
      isOffline: false,
      isInternetReachable: true,
      isChecking: false,
    });
  });

  it('maps unreachable connection as offline', () => {
    expect(
      mapNetInfoState({ isConnected: true, isInternetReachable: false })
    ).toMatchObject({
      isOnline: false,
      isOffline: true,
      isChecking: false,
    });
  });

  it('keeps checking while reachability is unknown', () => {
    expect(
      mapNetInfoState({ isConnected: true, isInternetReachable: null })
    ).toMatchObject({
      isOnline: false,
      isOffline: false,
      isChecking: true,
    });
  });
});
