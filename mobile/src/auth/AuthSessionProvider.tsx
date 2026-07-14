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
  signOutFirebaseUser,
  subscribeToFirebaseAuth,
} from './authService';
import { getFirebaseConfigError } from './firebase';
import {
  validateClienteSession,
  type MobileAuthStatus,
} from './session';

type AuthSessionContextValue = {
  status: MobileAuthStatus;
  user: User | null;
  errorMessage: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
};

const AuthSessionContext = createContext<AuthSessionContextValue | null>(null);

export function AuthSessionProvider({ children }: PropsWithChildren) {
  const validationSeq = useRef(0);
  const [status, setStatus] = useState<MobileAuthStatus>('checking');
  const [user, setUser] = useState<User | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const clienteApi = useMemo(
    () => createClienteApi(() => getFirebaseIdToken()),
    []
  );

  const applyValidatedUser = useCallback(
    async (firebaseUser: User, options: { recordLogin?: boolean } = {}) => {
      const seq = validationSeq.current + 1;
      validationSeq.current = seq;

      setStatus('validating');
      setErrorMessage(null);

      const result = await validateClienteSession(firebaseUser, clienteApi, options);

      if (validationSeq.current !== seq) return;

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
        return;
      }

      if (result.status === 'signed_out') {
        await signOutFirebaseUser().catch(() => undefined);
        queryClient.clear();
        setUser(null);
        setStatus('signed_out');
        setErrorMessage(result.reason);
        return;
      }

      if (result.status === 'forbidden') {
        setUser(result.user);
        setStatus('forbidden');
        setErrorMessage(result.reason);
        return;
      }

      setUser(result.user);
      setStatus('error');
      setErrorMessage(result.reason);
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
      setStatus('validating');
      setErrorMessage(null);
      const signedInUser = await signInWithEmail(email, password);
      setUser(signedInUser);
      await applyValidatedUser(signedInUser, { recordLogin: true });
    },
    [applyValidatedUser]
  );

  const signOut = useCallback(async () => {
    validationSeq.current += 1;
    await signOutFirebaseUser();
    queryClient.clear();
    setUser(null);
    setStatus('signed_out');
    setErrorMessage(null);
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
      signIn,
      signOut,
      refreshSession,
    }),
    [errorMessage, refreshSession, signIn, signOut, status, user]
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
