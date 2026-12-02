import { useEffect, useRef, useState } from 'react';

/** How long the “Cupón generado” card overlay stays visible. */
export const PRODUCT_COUPON_SUCCESS_OVERLAY_MS = 3500;

/**
 * Stores generated coupon codes per product key, auto-clearing after a short delay
 * so the success overlay on the product card does not stay forever.
 */
export function useTemporaryGeneratedCodes(dismissMs = PRODUCT_COUPON_SUCCESS_OVERLAY_MS) {
  const [codes, setCodes] = useState<Record<string, string>>({});
  const timersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => {
    return () => {
      Object.values(timersRef.current).forEach(clearTimeout);
    };
  }, []);

  function setTemporaryCode(key: string, code: string) {
    setCodes((current) => ({ ...current, [key]: code }));

    const existing = timersRef.current[key];
    if (existing) clearTimeout(existing);

    timersRef.current[key] = setTimeout(() => {
      setCodes((current) => {
        const next = { ...current };
        delete next[key];
        return next;
      });
      delete timersRef.current[key];
    }, dismissMs);
  }

  return { codes, setTemporaryCode };
}
