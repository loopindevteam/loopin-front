import { useCallback } from 'react';
import { BackHandler } from 'react-native';
import { useFocusEffect, useRouter, type Href } from 'expo-router';
import { goBackOrReplace } from './goBackOrReplace';

/**
 * Same behavior as the header back arrow: pop when possible, else replace to fallback.
 * Also wires Android hardware / gesture back while the screen is focused.
 */
export function useNavigateBack(fallbackHref: Href) {
  const router = useRouter();

  const goBack = useCallback(() => {
    goBackOrReplace(router, fallbackHref);
  }, [fallbackHref, router]);

  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        goBack();
        return true;
      });
      return () => sub.remove();
    }, [goBack])
  );

  return goBack;
}
