import type { Href, Router } from 'expo-router';
import { hapticLight } from '@/utils/haptics';

/** Vuelve con animación inversa si hay historial; si no, replace como fallback. */
export function goBackOrReplace(router: Router, href: Href) {
  hapticLight();
  if (router.canGoBack()) {
    router.back();
    return;
  }

  router.replace(href);
}
