import { useEffect, useCallback, useState } from "react";
import { UseFormSetValue } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useLocationForm } from "./useLocationForm";
import { useAuth } from "./useAuth";
import toast from "react-hot-toast";
import { logger } from "@/utils/logger";
import { z } from "zod";
import { getOnboardingRedirectTarget } from "@/lib/client/authRedirectTarget";
import {
    clearPostLoginNavigation,
    isPostLoginNavigationPending,
} from "@/lib/auth/postLoginNavigation";

export const onboardingSchema = z.object({
    nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
    apellido: z.string().min(2, "El apellido debe tener al menos 2 caracteres"),
    dni: z.string().min(7, "El DNI debe tener entre 7 y 8 dígitos").max(8, "El DNI no puede tener más de 8 dígitos"),
    celular: z.string().optional(),
    provincia: z.number().optional(),
    localidad: z.number().optional(),
    fechaNacimiento: z.string().min(1, "La fecha de nacimiento es requerida"),
});

export type OnboardingData = z.infer<typeof onboardingSchema>;

interface UseOnboardingHooksProps {
    setValue: UseFormSetValue<OnboardingData>;
}

export const useOnboardingHooks = ({ setValue }: UseOnboardingHooksProps) => {
    const router = useRouter();
    const {
        isLoading: authLoading,
        needsOnboarding,
        user,
        token,
        hasLoadedFromStorage,
        hasResolvedFirebaseAuth,
        logout,
    } = useAuth();

    const {
        provinciaOptions,
        localidadOptions,
        selectedProvincia,
        selectedLocalidad,
        setSelectedProvincia,
        setSelectedLocalidad,
        isLoading: locationsLoading,
    } = useLocationForm();

    // ============================================================================
    // HANDLER: Logout
    // ============================================================================
    const handleLogout = useCallback(async () => {
        try {
            if (typeof window !== 'undefined') {
                sessionStorage.setItem('__logout_in_progress__', 'true');
            }

            await logout();
        } catch (error) {
            logger.error("Error en logout desde onboarding", error, { category: "auth" });

            try {
                const { authCookies } = await import("@/utils/authCookies");
                authCookies.clearAuth();
                if (typeof window !== 'undefined') {
                    sessionStorage.clear();
                }
            } catch (storageError) {
                logger.error("Error limpiando storage", storageError, { category: "auth" });
            }

            window.location.href = "/login";
        } finally {
            if (typeof window !== 'undefined') {
                sessionStorage.removeItem('__logout_in_progress__');
            }
        }
    }, [logout]);

    // Una marca de una navegación anterior no frena el guard de esta visita.
    useEffect(() => {
        clearPostLoginNavigation();
    }, []);

    // Mientras el guard redirige, la página muestra el spinner: el form (con el
    // aviso que escribe la marca de encargado) no queda interactivo. Es estado
    // seteado en el effect porque recién ahí la marca de una visita anterior
    // ya está limpia.
    const [isRedirecting, setIsRedirecting] = useState(false);

    useEffect(() => {
        // completeOnboarding ya navega al destino: no repetirlo.
        if (isPostLoginNavigationPending()) return;
        const target = getOnboardingRedirectTarget({
            hasLoadedFromStorage,
            authLoading,
            needsOnboarding,
            user,
            token,
            hasResolvedFirebaseAuth,
        });
        if (target) {
            setIsRedirecting(true);
            router.replace(target);
        }
    }, [authLoading, hasLoadedFromStorage, hasResolvedFirebaseAuth, needsOnboarding, router, token, user]);

    // Al elegir provincia/localidad se actualiza el form en el mismo evento, sin un efecto.
    const handleProvinciaChange = useCallback(
        (provinciaId: number | null) => {
            setSelectedProvincia(provinciaId);
            if (provinciaId) {
                setValue("provincia", provinciaId, { shouldValidate: true });
            }
        },
        [setSelectedProvincia, setValue]
    );

    const handleLocalidadChange = useCallback(
        (localidadId: number | null) => {
            setSelectedLocalidad(localidadId);
            if (localidadId) {
                setValue("localidad", localidadId, { shouldValidate: true });
            }
        },
        [setSelectedLocalidad, setValue]
    );

    // ============================================================================
    // EFFECT: Timeout de emergencia
    // ============================================================================
    useEffect(() => {
        if (!hasLoadedFromStorage || authLoading) {
            return;
        }

        const emergencyTimeout = setTimeout(() => {
            toast.error("Sesión expirada. Volviendo al login...", { duration: 3000 });
            handleLogout();
        }, 10 * 60 * 1000); // 10 minutos

        return () => clearTimeout(emergencyTimeout);
    }, [hasLoadedFromStorage, authLoading, handleLogout]);

    // ============================================================================
    // EFFECT: Manejo de conexión online/offline
    // ============================================================================
    useEffect(() => {
        const handleOffline = () => {
            toast.error("Conexión perdida. Verificá tu internet.", { duration: 5000 });
        };

        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    return {
        // Auth state
        authLoading,
        needsOnboarding,
        user,
        token,
        hasLoadedFromStorage,
        isRedirecting,

        // Location state
        provinciaOptions,
        localidadOptions,
        selectedProvincia,
        selectedLocalidad,
        setSelectedProvincia: handleProvinciaChange,
        setSelectedLocalidad: handleLocalidadChange,
        locationsLoading,
        
        // Handlers
        handleLogout,
    };
};

