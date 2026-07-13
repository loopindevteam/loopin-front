import { create } from 'zustand';
import { User } from 'firebase/auth';
import type { AuthRole, AuthUserProfile } from '@/types/auth';
import type { EncargadoSetupStatus } from '@/lib/auth/encargadoSetup';

type AuthState =
    | { type: 'LOADING' }
    | { type: 'UNAUTHENTICATED' }
    | { type: 'EMAIL_NOT_VERIFIED'; firebaseUser: User }
    | { type: 'NEEDS_ONBOARDING'; firebaseUser: User | null; token: string }
    | { type: 'AUTHENTICATED'; firebaseUser: User | null; token: string; role: AuthRole; profile: AuthUserProfile }
    | { type: 'UPDATE_LOADING' }; // 🆕 Para forzar re-renders

interface AuthStore {
    // Estado principal
    state: AuthState;
    hasLoadedFromStorage: boolean;
    hasResolvedFirebaseAuth: boolean;
    encargadoSetup: EncargadoSetupStatus | null;
    
    // 🆕 Estados de loading específicos para operaciones
    operationLoading: {
        isLogginIn: boolean;
        isLoggingInWithGoogle: boolean;
        isLoggingOut: boolean;
        isResendingEmail: boolean;
    };

    // Acciones principales
    setState: (state: AuthState) => void;
    setHasLoadedFromStorage: (loaded: boolean) => void;
    setHasResolvedFirebaseAuth: (resolved: boolean) => void;
    setEncargadoSetup: (setup: EncargadoSetupStatus | null) => void;
    reset: () => void;

    // 🆕 Acciones para manejar loading de operaciones específicas
    setIsLogginIn: (loading: boolean) => void;
    setIsLoggingInWithGoogle: (loading: boolean) => void;
    setIsLoggingOut: (loading: boolean) => void;
    setIsResendingEmail: (loading: boolean) => void;

    // Getters derivados
    isLoading: () => boolean;
    isAuthenticated: () => boolean;
    hasFirebaseSession: () => boolean;
    needsOnboarding: () => boolean;
    emailNotVerified: () => boolean;
    getUser: () => User | null;
    getToken: () => string | null;
    getRole: () => AuthRole | null;
    getProfile: () => AuthUserProfile | null;
    getEncargadoSetup: () => EncargadoSetupStatus | null;
    
    // 🆕 Getters para loading específicos
    getIsLogginIn: () => boolean;
    getIsLoggingInWithGoogle: () => boolean;
    getIsLoggingOut: () => boolean;
    getIsResendingEmail: () => boolean;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
    state: { type: 'LOADING' },
    hasLoadedFromStorage: false,
    hasResolvedFirebaseAuth: false,
    encargadoSetup: null,
    
    // 🆕 Estado inicial de loading de operaciones
    operationLoading: {
        isLogginIn: false,
        isLoggingInWithGoogle: false,
        isLoggingOut: false,
        isResendingEmail: false,
    },

    setState: (state) => {
        // 🆕 Manejar el caso especial de UPDATE_LOADING
        if (state.type === 'UPDATE_LOADING') {
            set((currentState) => ({ 
                ...currentState, 
                // Simplemente cambiar algo para forzar re-render
                _lastUpdate: Date.now() 
            }));
        } else {
            set({ state });
        }
    },
    
    setHasLoadedFromStorage: (loaded) => set({ hasLoadedFromStorage: loaded }),

    setHasResolvedFirebaseAuth: (resolved) => set({ hasResolvedFirebaseAuth: resolved }),

    setEncargadoSetup: (setup) => set({ encargadoSetup: setup }),
    
    reset: () => set({
        state: { type: 'UNAUTHENTICATED' },
        hasLoadedFromStorage: true,
        hasResolvedFirebaseAuth: true,
        encargadoSetup: null,
        // 🆕 Resetear también los loading states
        operationLoading: {
            isLogginIn: false,
            isLoggingInWithGoogle: false,
            isLoggingOut: false,
            isResendingEmail: false,
        }
    }),

    // 🆕 Acciones para manejar loading específicos
    setIsLogginIn: (loading) => set((state) => ({
        ...state,
        operationLoading: {
            ...state.operationLoading,
            isLogginIn: loading
        }
    })),

    setIsLoggingInWithGoogle: (loading) => set((state) => ({
        ...state,
        operationLoading: {
            ...state.operationLoading,
            isLoggingInWithGoogle: loading
        }
    })),

    setIsLoggingOut: (loading) => set((state) => ({
        ...state,
        operationLoading: {
            ...state.operationLoading,
            isLoggingOut: loading
        }
    })),

    setIsResendingEmail: (loading) => set((state) => ({
        ...state,
        operationLoading: {
            ...state.operationLoading,
            isResendingEmail: loading
        }
    })),

    // Getters principales
    isLoading: () => get().state.type === 'LOADING',
    isAuthenticated: () => get().state.type === 'AUTHENTICATED',
    hasFirebaseSession: () => {
        const state = get().state;
        return (
            (state.type === 'NEEDS_ONBOARDING' || state.type === 'AUTHENTICATED') &&
            Boolean(state.token)
        );
    },
    needsOnboarding: () => get().state.type === 'NEEDS_ONBOARDING',
    emailNotVerified: () => get().state.type === 'EMAIL_NOT_VERIFIED',

    getUser: () => {
        const state = get().state;
        if (state.type === 'UNAUTHENTICATED' || state.type === 'LOADING' || state.type === 'UPDATE_LOADING') {
            return null;
        }
        return state.firebaseUser;
    },
    
    getToken: () => {
        const state = get().state;
        if (state.type === 'NEEDS_ONBOARDING' || state.type === 'AUTHENTICATED') {
            return state.token;
        }
        return null;
    },
    
    getRole: () => {
        const state = get().state;
        if (state.type === 'AUTHENTICATED') {
            return state.role;
        }
        return null;
    },
    
    getProfile: () => {
        const state = get().state;
        if (state.type === 'AUTHENTICATED') {
            return state.profile;
        }
        return null;
    },

    getEncargadoSetup: () => get().encargadoSetup,

    // 🆕 Getters para loading específicos
    getIsLogginIn: () => get().operationLoading.isLogginIn,
    getIsLoggingInWithGoogle: () => get().operationLoading.isLoggingInWithGoogle,
    getIsLoggingOut: () => get().operationLoading.isLoggingOut,
    getIsResendingEmail: () => get().operationLoading.isResendingEmail,
}));