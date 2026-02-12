import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { logger } from "@/utils/logger";
import { useAuth } from "@/hooks/useAuth";

/**
 * Hook especializado para manejar redirecciones después del login
 * Responsabilidad única: lógica de redirección basada en estado de autenticación
 */
export function useLoginRedirect() {
    const router = useRouter();
    const {
        isLoading: authLoading,
        isAuthenticated,
        needsOnboarding,
        emailNotVerified,
        userRole,
        hasLoadedFromStorage,
    } = useAuth();

    const hasRedirectedRef = useRef(false);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Redirección principal
    useEffect(() => {
        // Esperar a que cargue desde storage Y que termine el loading de auth
        if (!hasLoadedFromStorage || authLoading) {
            logger.log("⏳ Esperando carga completa...", { hasLoadedFromStorage, authLoading });
            return;
        }

        // Prevenir múltiples redirecciones usando ref
        if (hasRedirectedRef.current) {
            return;
        }

        logger.log("🔍 LoginPage - Estado actual:", {
            isAuthenticated,
            needsOnboarding,
            emailNotVerified,
            userRole,
        });

        // Si email no verificado, mostrar modal (no redirigir)
        if (emailNotVerified) {
            logger.log("🔒 Email no verificado - mostrar modal");
            return;
        }

        // Si necesita onboarding, redirigir UNA SOLA VEZ
        if (needsOnboarding) {
            logger.log("🔄 Redirigiendo a onboarding");
            hasRedirectedRef.current = true;

            timeoutRef.current = setTimeout(() => {
                router.push("/onboarding");
            }, 100);
            return;
        }

        // Verificar autenticación completa
        if (isAuthenticated && userRole && !needsOnboarding && !emailNotVerified) {
            logger.log("✅ Usuario completamente autenticado - redirigiendo inmediatamente");
            hasRedirectedRef.current = true;

            const targetPath = userRole === 'cliente' ? '/home' : '/res/dashboard';
            logger.log(`🎯 Redirigiendo a: ${targetPath}`);

            timeoutRef.current = setTimeout(() => {
                router.push(targetPath);
            }, 50);
            return;
        }

    }, [
        hasLoadedFromStorage,
        authLoading,
        isAuthenticated,
        needsOnboarding,
        emailNotVerified,
        userRole,
        router
    ]);

    // Reset redirection flag solo cuando cambia el estado de autenticación completamente
    useEffect(() => {
        // Solo resetear si el usuario cambió (logout/login diferente)
        if (!isAuthenticated && !needsOnboarding && !emailNotVerified) {
            hasRedirectedRef.current = false;
        }
    }, [isAuthenticated, needsOnboarding, emailNotVerified]);

    // Cleanup al desmontar
    useEffect(() => {
        const timeout = timeoutRef.current;
        return () => {
            if (timeout) {
                clearTimeout(timeout);
            }
        };
    }, []);
}

