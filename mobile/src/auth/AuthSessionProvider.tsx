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
import { createClienteApi } from '@/api/client';
import { prefetchClienteBootstrap } from '@/query/clienteBootstrap';
import { queryClient } from '@/query/client';
import {
  getCurrentFirebaseUser,
  getFirebaseIdToken,
  signInWithEmail,
  signInWithGoogle,
  signOutFirebaseUser,
  subscribeToFirebaseAuth,
} from './authService';
import { getFirebaseConfigError } from './firebase';
import { mapSignInOutcome, type SignInOutcome } from './signInOutcome';
import {
  validateClienteSession,
  type MobileAuthStatus,
  type MobileSessionValidationResult,
} from './session';

type AuthSessionContextValue = {
  status: MobileAuthStatus;
  user: User | null;
  errorMessage: string | null;
  /** Splash de marca: cold start o login en curso. */
  showBrandLoader: boolean;
  signIn: (email: string, password: string) => Promise<SignInOutcome>;
  signInGoogle: () => Promise<SignInOutcome>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
};

const AuthSessionContext = createContext<AuthSessionContextValue | null>(null);

export function AuthSessionProvider({ children }: PropsWithChildren) {
  const validationSeq = useRef(0);
  const [status, setStatus] = useState<MobileAuthStatus>('checking');
  const [user, setUser] = useState<User | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [bootSettled, setBootSettled] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const clienteApi = useMemo(
    () => createClienteApi(() => getFirebaseIdToken()),
    []
  );

  useEffect(() => {
    if (status === 'checking' || status === 'validating') {
      return;
    }
    setBootSettled(true);
    setIsSigningIn(false);
  }, [status]);

  const showBrandLoader = !bootSettled || isSigningIn;

  const applyValidatedUser = useCallback(
    async (
      firebaseUser: User,
      options: { recordLogin?: boolean } = {}
    ): Promise<MobileSessionValidationResult | null> => {
      const seq = validationSeq.current + 1;
      validationSeq.current = seq;

      setStatus('validating');
      setErrorMessage(null);

      const result = await validateClienteSession(firebaseUser, clienteApi, options);

      if (validationSeq.current !== seq) return null;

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
          }
        });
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
    [clienteApi]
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

  const value = useMemo<AuthSessionContextValue>(
    () => ({
      status,
      user,
      errorMessage,
      showBrandLoader,
      signIn,
      signInGoogle,
      signOut,
      refreshSession,
    }),
    [errorMessage, refreshSession, showBrandLoader, signIn, signInGoogle, signOut, status, user]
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

export function useMobileAuthSession() {
  const value = useContext(AuthSessionContext);

  if (!value) {
    throw new Error('useMobileAuthSession debe usarse dentro de AuthSessionProvider');
  }

  return value;
}
