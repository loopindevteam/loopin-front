// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-04).
import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { isClienteInactiveError } from '@/auth/clienteInactive';
import { REACTIVATE_HREF } from '@/auth/routes';

/** Si el error es USER_INACTIVE / ACCOUNT_INACTIVE, manda al flujo de reactivacion. */
export function useRedirectOnClienteInactive() {
  const router = useRouter();
  const { markAccountInactive } = useMobileAuthSession();

  return useCallback(
    (error: unknown) => {
      if (!isClienteInactiveError(error)) return false;
      markAccountInactive(error.message);
      router.replace(REACTIVATE_HREF);
      return true;
    },
    [markAccountInactive, router]
  );
}
