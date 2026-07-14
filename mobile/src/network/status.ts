export type NetInfoLikeState = {
  isConnected: boolean | null;
  isInternetReachable: boolean | null;
};

export type NetworkStatus = {
  isOnline: boolean;
  isOffline: boolean;
  isInternetReachable: boolean | null;
  isChecking: boolean;
};

export const initialNetworkStatus: NetworkStatus = {
  isOnline: true,
  isOffline: false,
  isInternetReachable: null,
  isChecking: true,
};

export function mapNetInfoState(state: NetInfoLikeState): NetworkStatus {
  const isChecking = state.isInternetReachable === null;
  const isOnline = Boolean(state.isConnected && state.isInternetReachable !== false);

  return {
    isOnline,
    isOffline: !isOnline && !isChecking,
    isInternetReachable: state.isInternetReachable,
    isChecking,
  };
}
