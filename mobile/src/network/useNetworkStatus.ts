import NetInfo from '@react-native-community/netinfo';
import { useEffect, useState } from 'react';
import {
  initialNetworkStatus,
  mapNetInfoState,
  type NetworkStatus,
} from './status';

export function useNetworkStatus(): NetworkStatus {
  const [status, setStatus] = useState<NetworkStatus>(initialNetworkStatus);

  useEffect(() => {
    let mounted = true;

    void NetInfo.fetch().then((state) => {
      if (!mounted) return;
      setStatus(mapNetInfoState(state));
    });

    const unsubscribe = NetInfo.addEventListener((state) => {
      setStatus(mapNetInfoState(state));
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  return status;
}
export type { NetworkStatus };
