import { useMemo } from 'react';
import { useAuthStore } from '@/stores/useAuthStore';
import type { AuthContextType } from './types';

interface UseAuthContextValueOptions {
    login: AuthContextType['login'];
    loginWithGoogle: AuthContextType['loginWithGoogle'];
    logout: AuthContextType['logout'];
    completeOnboarding: AuthContextType['completeOnboarding'];
    refreshAuthSessionAndRedirectHome: AuthContextType['refreshAuthSessionAndRedirectHome'];
    resendVerificationEmail: AuthContextType['resendVerificationEmail'];
}

export function useAuthContextValue({
    login,
    loginWithGoogle,
    logout,
    completeOnboarding,
    refreshAuthSessionAndRedirectHome,
    resendVerificationEmail,
}: UseAuthContextValueOptions): AuthContextType {
    const state = useAuthStore((s) => s.state);
    const hasLoadedFromStorage = useAuthStore((s) => s.hasLoadedFromStorage);
    const hasResolvedFirebaseAuth = useAuthStore((s) => s.hasResolvedFirebaseAuth);
    const encargadoSetup = useAuthStore((s) => s.encargadoSetup);
    const isLogginIn = useAuthStore((s) => s.operationLoading.isLogginIn);
    const isLoggingInWithGoogle = useAuthStore(
        (s) => s.operationLoading.isLoggingInWithGoogle
    );
    const isLoggingOut = useAuthStore((s) => s.operationLoading.isLoggingOut);

    // Memoizado: sin esto, AuthContext.Provider recibe un object literal nuevo en
    // cada render (incluso cuando ningún campo relevante cambió), lo que fuerza a
    // re-renderizar a los 18+ consumidores de useAuth() en toda la app cada vez que
    // AuthProvider se re-renderiza por cualquier motivo no relacionado.
    return useMemo(() => {
        const isLoading = state.type === 'LOADING';
        const isAuthenticated = state.type === 'AUTHENTICATED';
        const hasFirebaseSession =
            (state.type === 'NEEDS_ONBOARDING' || state.type === 'AUTHENTICATED') &&
            Boolean(state.token);
        const needsOnboarding = state.type === 'NEEDS_ONBOARDING';
        const emailNotVerified = state.type === 'EMAIL_NOT_VERIFIED';

        const user =
            state.type === 'UNAUTHENTICATED' || state.type === 'LOADING'
                ? null
                : state.firebaseUser;

        const token =
            state.type === 'NEEDS_ONBOARDING' || state.type === 'AUTHENTICATED'
                ? state.token
                : null;

        const userRole = state.type === 'AUTHENTICATED' ? state.role : null;
        const userProfile = state.type === 'AUTHENTICATED' ? state.profile : null;

        return {
            isLoading,
            isAuthenticated,
            hasFirebaseSession,
            needsOnboarding,
            emailNotVerified,
            user,
            token,
            userRole,
            userProfile,
            hasLoadedFromStorage,
            hasResolvedFirebaseAuth,
            isLogginIn,
            isLoggingInWithGoogle,
            isLoggingOut,
            login,
            loginWithGoogle,
            logout,
            completeOnboarding,
            refreshAuthSessionAndRedirectHome,
            resendVerificationEmail,
            encargadoSetup,
        };
    }, [
        state,
        hasLoadedFromStorage,
        hasResolvedFirebaseAuth,
        isLogginIn,
        isLoggingInWithGoogle,
        isLoggingOut,
        login,
        loginWithGoogle,
        logout,
        completeOnboarding,
        refreshAuthSessionAndRedirectHome,
        resendVerificationEmail,
        encargadoSetup,
    ]);
}
