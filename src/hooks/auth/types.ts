import type { User } from 'firebase/auth';
import type { AuthRole, AuthUserProfile } from '@/types/auth';

export interface AuthContextType {
    isLoading: boolean;
    isAuthenticated: boolean;
    hasFirebaseSession: boolean;
    needsOnboarding: boolean;
    emailNotVerified: boolean;
    user: User | null;
    token: string | null;
    userRole: AuthRole | null;
    userProfile: AuthUserProfile | null;
    hasLoadedFromStorage: boolean;
    hasResolvedFirebaseAuth: boolean;
    isLogginIn: boolean;
    isLoggingInWithGoogle: boolean;
    isLoggingOut: boolean;
    login: (email: string, password: string, returnPath?: string | null) => Promise<boolean>;
    loginWithGoogle: (returnPath?: string | null) => Promise<boolean>;
    logout: () => Promise<void>;
    completeOnboarding: () => Promise<void>;
    refreshAuthSessionAndRedirectHome: () => Promise<void>;
    resendVerificationEmail: () => Promise<void>;
    encargadoSetup: import('@/lib/auth/encargadoSetup').EncargadoSetupStatus | null;
}

export type AuthRoleResult = AuthRole | null;

export const LOGOUT_IN_PROGRESS_KEY = '__LOGOUT_IN_PROGRESS__';
