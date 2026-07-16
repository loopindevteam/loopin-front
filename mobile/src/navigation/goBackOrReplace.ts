import type { Href, Router } from 'expo-router';

/** Vuelve con animación inversa si hay historial; si no, replace como fallback. */
export function goBackOrReplace(router: Router, href: Href) {
  if (router.canGoBack()) {
    router.back();
    return;
  }

  router.replace(href);
}
