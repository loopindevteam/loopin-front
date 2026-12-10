// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-02, C-01, C-04, C-06, C-12).
import type { PropsWithChildren } from 'react';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { User } from 'firebase/auth';
import { ApiDomainError } from '@loopin/api-client';
import { createAuthApi, createClienteApi } from '@/api/client';
import { prefetchClienteBootstrap } from '@/query/clienteBootstrap';
import { queryClient } from '@/query/client';
import {
  getCurrentFirebaseUser,
  getFirebaseIdToken,
  hasGoogleProvider,
  hasPasswordProvider,
  reauthenticateWithEmailPassword,
  reauthenticateWithGoogle,
  signInWithEmail,
  signInWithGoogle,
  signOutFirebaseUser,
  subscribeToFirebaseAuth,
} from './authService';
import { getFirebaseConfigError } from './firebase';
import { mapSignInOutcome, type SignInOutcome } from './signInOutcome';
import {
  validateMobileSession,
  type MobileAuthStatus,
  type MobileSessionValidationResult,
} from './session';

type AuthSessionContextValue = {
  status: MobileAuthStatus;
  user: User | null;
  /** Solo definido cuando `status === 'encargado'`. Usar `canManageStaff`/`isBusinessRole` de `@loopin/auth-core` para gating. */
  businessRole: 'encargado' | 'operativo' | null;
  errorMessage: string | null;
  /** Splash de marca: cold start o login en curso; se mantiene hasta terminar el intro. */
  showBrandLoader: boolean;
  /** Marca el intro de marca como terminado (permite navegar si auth ya settled). */
  markBrandIntroComplete: () => void;
  signIn: (email: string, password: string) => Promise<SignInOutcome>;
  signInGoogle: () => Promise<SignInOutcome>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
  /** Baja logica; deja la sesion lista para signOut del caller tras 200. */
  deactivateAccount: () => Promise<void>;
  /**
   * Reactiva cuenta inactiva. Reautentica segun proveedor y vuelve a validar sesion.
   * `password` requerido si method es password (o la cuenta solo tiene email/password).
   */
  reactivateAccount: (options?: {
    password?: string;
    method?: 'password' | 'google' | 'auto';
  }) => Promise<SignInOutcome>;
  canReactivateWithPassword: boolean;
  canReactivateWithGoogle: boolean;
  /** Marca la sesion como inactiva (p. ej. ante USER_INACTIVE en una mutacion). */
  markAccountInactive: (reason?: string) => void;
};

const AuthSessionContext = createContext<AuthSessionContextValue | null>(null);

export function AuthSessionProvider({ children }: PropsWithChildren) {
  const validationSeq = useRef(0);
  const [status, setStatus] = useState<MobileAuthStatus>('checking');
  const [user, setUser] = useState<User | null>(null);
  const [businessRole, setBusinessRole] = useState<'encargado' | 'operativo' | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [bootSettled, setBootSettled] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [brandIntroDone, setBrandIntroDone] = useState(false);

  const clienteApi = useMemo(
    () => createClienteApi(() => getFirebaseIdToken()),
    []
  );
  const authApi = useMemo(
    () => createAuthApi(() => getFirebaseIdToken()),
    []
  );

  useEffect(() => {
    if (status === 'checking' || status === 'validating') {
      return;
    }
    setBootSettled(true);
    setIsSigningIn(false);
  }, [status]);

  const markBrandIntroComplete = useCallback(() => {
    setBrandIntroDone(true);
  }, []);

  /** Visible hasta auth settled y un intro completo (no navegar a mitad de animación). */
  const showBrandLoader = !bootSettled || isSigningIn || !brandIntroDone;

  const applyValidatedUser = useCallback(
    async (
      firebaseUser: User,
      options: { recordLogin?: boolean } = {}
    ): Promise<MobileSessionValidationResult | null> => {
      const seq = validationSeq.current + 1;
      validationSeq.current = seq;

      setStatus('validating');
      setErrorMessage(null);

      const result = await validateMobileSession(firebaseUser, clienteApi, authApi, options);

      if (validationSeq.current !== seq) return null;

      setBusinessRole(result.status === 'encargado' ? result.role : null);

      if (result.status === 'encargado') {
        setUser(result.user);
        setStatus('encargado');
        setErrorMessage(null);
        return result;
      }

      if (result.status === 'cliente') {
        setUser(result.user);
        setStatus('cliente');
        setErrorMessage(null);
        void prefetchClienteBootstrap(queryClient).catch(async (error: unknown) => {
          if (validationSeq.current !== seq) return;
          if (isUnauthenticatedError(error)) {
            await signOutFirebaseUser().catch(() => undefined);
            queryClient.clear();
            setUser(null);
            setStatus('signed_out');
            setErrorMessage('Tu sesión expiró. Volvé a iniciar sesión.');
            return;
          }
          if (isUserInactiveError(error)) {
            setUser(result.user);
            setStatus('inactive');
            setErrorMessage(
              'La cuenta se encuentra desactivada. ¿Querés reactivarla?'
            );
          }
        });
        return result;
      }

      if (result.status === 'needs_tyc') {
        setUser(result.user);
        setStatus('needs_tyc');
        setErrorMessage(null);
        return result;
      }

      if (result.status === 'inactive') {
        setUser(result.user);
        setStatus('inactive');
        setErrorMessage(result.reason);
        return result;
      }

      if (result.status === 'signed_out') {
        await signOutFirebaseUser().catch(() => undefined);
        queryClient.clear();
        setUser(null);
        setStatus('signed_out');
        setErrorMessage(result.reason);
        return result;
      }

      if (result.status === 'forbidden') {
        setUser(result.user);
        setStatus('forbidden');
        setErrorMessage(result.reason);
        return result;
      }

      setUser(result.user);
      setStatus('error');
      setErrorMessage(result.reason);
      return result;
    },
    [authApi, clienteApi]
  );

  useEffect(() => {
    const configError = getFirebaseConfigError();
    if (configError) {
      setStatus('error');
      setErrorMessage(configError);
      return undefined;
    }

    try {
      return subscribeToFirebaseAuth((firebaseUser) => {
        if (!firebaseUser) {
          validationSeq.current += 1;
          queryClient.clear();
          setUser(null);
          setStatus('signed_out');
          setErrorMessage(null);
          return;
        }

        setUser(firebaseUser);

        // Firebase signs the user in as soon as an email account is created.
        // Keep that session alive while registration waits for email verification;
        // the backend cannot create/validate the cliente before that point.
        if (!firebaseUser.emailVerified) {
          validationSeq.current += 1;
          setStatus('signed_out');
          setErrorMessage(null);
          return;
        }

        void applyValidatedUser(firebaseUser);
      });
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error ? error.message : 'No se pudo inicializar Firebase Auth.'
      );
      return undefined;
    }
  }, [applyValidatedUser]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      setErrorMessage(null);
      try {
        const signedInUser = await signInWithEmail(email, password);
        setIsSigningIn(true);
        setBrandIntroDone(false);
        setStatus('validating');
        setUser(signedInUser);
        const result = await applyValidatedUser(signedInUser, { recordLogin: true });
        return mapSignInOutcome(result);
      } catch (error) {
        setUser(null);
        setStatus('signed_out');
        setIsSigningIn(false);
        throw error;
      }
    },
    [applyValidatedUser]
  );

  const signInGoogle = useCallback(async () => {
    setErrorMessage(null);
    try {
      const signedInUser = await signInWithGoogle();
      setIsSigningIn(true);
      setBrandIntroDone(false);
      setStatus('validating');
      setUser(signedInUser);
      const result = await applyValidatedUser(signedInUser, { recordLogin: true });
      return mapSignInOutcome(result);
    } catch (error) {
      setUser(null);
      setStatus('signed_out');
      setIsSigningIn(false);
      throw error;
    }
  }, [applyValidatedUser]);

  const signOut = useCallback(async () => {
    validationSeq.current += 1;
    try {
      await signOutFirebaseUser();
    } finally {
      queryClient.clear();
      setUser(null);
      setBusinessRole(null);
      setStatus('signed_out');
      setErrorMessage(null);
    }
  }, []);

  const refreshSession = useCallback(async () => {
    const firebaseUser = getCurrentFirebaseUser();
    if (!firebaseUser) {
      queryClient.clear();
      setUser(null);
      setStatus('signed_out');
      return;
    }

    await firebaseUser.getIdToken(true);
    await applyValidatedUser(firebaseUser);
  }, [applyValidatedUser]);

  const deactivateAccount = useCallback(async () => {
    await clienteApi.deactivateCliente();
  }, [clienteApi]);

  const markAccountInactive = useCallback((reason?: string) => {
    queryClient.clear();
    setStatus('inactive');
    setErrorMessage(
      reason || 'La cuenta se encuentra desactivada. ¿Querés reactivarla?'
    );
  }, []);

  const reactivateAccount = useCallback(
    async (
      options: {
        password?: string;
        method?: 'password' | 'google' | 'auto';
      } = {}
    ) => {
      const firebaseUser = getCurrentFirebaseUser();
      if (!firebaseUser) {
        setStatus('signed_out');
        return 'error' as SignInOutcome;
      }

      setStatus('validating');
      setErrorMessage(null);

      const method =
        options.method ??
        (options.password
          ? 'password'
          : hasGoogleProvider(firebaseUser)
            ? 'google'
            : hasPasswordProvider(firebaseUser)
              ? 'password'
              : 'auto');

      try {
        if (method === 'password') {
          if (!options.password?.trim()) {
            setStatus('inactive');
            setErrorMessage('Ingresá tu contraseña para reactivar la cuenta.');
            return 'inactive';
          }
          await reauthenticateWithEmailPassword(options.password);
        } else if (method === 'google') {
          await reauthenticateWithGoogle();
        } else {
          await firebaseUser.getIdToken(true);
        }

        try {
          await clienteApi.reactivateCliente();
        } catch (error) {
          if (error instanceof ApiDomainError && error.code === 'RECENT_LOGIN_REQUIRED') {
            setStatus('inactive');
            setErrorMessage(
              'Debés volver a iniciar sesión para reactivar la cuenta.'
            );
            return 'inactive';
          }
          if (error instanceof ApiDomainError && error.status === 503) {
            await firebaseUser.getIdToken(true);
            await clienteApi.reactivateCliente();
          } else {
            throw error;
          }
        }

        const result = await applyValidatedUser(firebaseUser, { recordLogin: true });
        return mapSignInOutcome(result);
      } catch (error) {
        setStatus('inactive');
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'No pudimos reactivar la cuenta. Intentá de nuevo.'
        );
        throw error;
      }
    },
    [applyValidatedUser, clienteApi]
  );

  const canReactivateWithPassword = hasPasswordProvider(user);
  const canReactivateWithGoogle = hasGoogleProvider(user);

  const value = useMemo<AuthSessionContextValue>(
    () => ({
      status,
      user,
      businessRole,
      errorMessage,
      showBrandLoader,
      markBrandIntroComplete,
      signIn,
      signInGoogle,
      signOut,
      refreshSession,
      deactivateAccount,
      reactivateAccount,
      canReactivateWithPassword,
      canReactivateWithGoogle,
      markAccountInactive,
    }),
    [
      businessRole,
      canReactivateWithGoogle,
      canReactivateWithPassword,
      deactivateAccount,
      errorMessage,
      markAccountInactive,
      markBrandIntroComplete,
      reactivateAccount,
      refreshSession,
      showBrandLoader,
      signIn,
      signInGoogle,
      signOut,
      status,
      user,
    ]
  );

  return (
    <AuthSessionContext.Provider value={value}>
      {children}
    </AuthSessionContext.Provider>
  );
}

function isUnauthenticatedError(error: unknown) {
  return (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    error.status === 401
  );
}

function isUserInactiveError(error: unknown) {
  return (
    error instanceof ApiDomainError &&
    (error.code === 'USER_INACTIVE' || error.code === 'ACCOUNT_INACTIVE')
  );
}

export function useMobileAuthSession() {
  const value = useContext(AuthSessionContext);

  if (!value) {
    throw new Error('useMobileAuthSession debe usarse dentro de AuthSessionProvider');
  }

  return value;
}
