import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { logger } from "@/utils/logger";
import { User } from "firebase/auth";

export type AuthGuardState = 
    | { type: 'loading' }
    | { type: 'ready'; showVerification: boolean; user: User | null; email: string };

export function useRegisterStep1AuthGuard() {
    const router = useRouter();
    const {
        isLoading: authLoading,
        hasLoadedFromStorage,
        isAuthenticated,
        needsOnboarding,
        emailNotVerified,
        user
    } = useAuth();

    const [state, setState] = useState<AuthGuardState>({ type: 'loading' });

    useEffect(() => {
        if (!hasLoadedFromStorage || authLoading) {
            setState({ type: 'loading' });
            return;
        }

        // Si ya está completamente autenticado, redirigir al home
        if (isAuthenticated) {
            logger.log("✅ Usuario ya autenticado, redirigiendo");
            router.push("/home");
            return;
        }

        // Si necesita onboarding, redirigir
        if (needsOnboarding) {
            logger.log("🔄 Usuario necesita onboarding, redirigiendo");
            router.push("/onboarding");
            return;
        }

        // Si hay email no verificado desde el nuevo sistema, mostrar modal
        if (emailNotVerified && user) {
            logger.log("🔒 Email no verificado detectado desde AuthContext");
            setState({
                type: 'ready',
                showVerification: true,
                user,
                email: user.email || "",
            });
            return;
        }

        // Estado listo para mostrar formulario
        setState({
            type: 'ready',
            showVerification: false,
            user: null,
            email: "",
        });
    }, [hasLoadedFromStorage, authLoading, isAuthenticated, needsOnboarding, emailNotVerified, user, router]);

    return state;
}

