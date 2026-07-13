import { redirect } from "next/navigation";

import { useAuth } from "@/hooks/useAuth";
import { isEncargadoRegisterIntent } from "@/lib/auth/registerIntent";

import { User } from "firebase/auth";

export type AuthGuardState =
    | { type: 'loading' }
    | { type: 'ready'; showVerification: boolean; user: User | null; email: string };

export function useRegisterStep1AuthGuard(): AuthGuardState {
    const {
        isLoading: authLoading,
        hasLoadedFromStorage,
        isAuthenticated,
        needsOnboarding,
        emailNotVerified,
        user
    } = useAuth();

    if (!hasLoadedFromStorage || authLoading) {
        return { type: 'loading' };
    }

    if (isAuthenticated) {
        redirect('/home');
    }

    if (needsOnboarding) {
        if (isEncargadoRegisterIntent()) {
            redirect('/register/encargado/step2');
        }
        redirect('/onboarding');
    }

    if (emailNotVerified && user) {
        return {
            type: 'ready',
            showVerification: true,
            user,
            email: user.email || "",
        };
    }

    return {
        type: 'ready',
        showVerification: false,
        user: null,
        email: "",
    };
}
