import { useState, useEffect, useCallback, useRef } from "react";
import { UseFormSetValue, UseFormWatch } from "react-hook-form";
import { redirect } from "next/navigation";
import { useLocationForm } from "./useLocationForm";
import { useAuth } from "./useAuth";
import toast from "react-hot-toast";
import { logger } from "@/utils/logger";
import { z } from "zod";
import { getOnboardingRedirectTarget } from "@/lib/client/authRedirectTarget";
import { generateUsernameFromName } from '@/lib/auth/generateUsername';

export const onboardingSchema = z.object({
    nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
    apellido: z.string().min(2, "El apellido debe tener al menos 2 caracteres"),
    username: z.string()
        .min(3, "El username debe tener al menos 3 caracteres")
        .max(20, "El username no puede tener más de 20 caracteres")
        .regex(/^[a-zA-Z0-9_]+$/, "Solo letras, números y guiones bajos"),
    dni: z.string().min(7, "El DNI debe tener entre 7 y 8 dígitos").max(8, "El DNI no puede tener más de 8 dígitos"),
    dniConfirmacion: z.string().min(1, "Ingresá nuevamente tu DNI"),
    celular: z.string().optional(),
    provincia: z.number().optional(),
    localidad: z.number().optional(),
    fechaNacimiento: z.string().min(1, "La fecha de nacimiento es requerida"),
}).refine((data) => data.dni === data.dniConfirmacion, {
    message: "Los DNI no coinciden",
    path: ["dniConfirmacion"],
});

export type OnboardingData = z.infer<typeof onboardingSchema>;

interface UseOnboardingHooksProps {
    setValue: UseFormSetValue<OnboardingData>;
    watch: UseFormWatch<OnboardingData>;
}

export const useOnboardingHooks = ({ setValue, watch }: UseOnboardingHooksProps) => {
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

    const [usernameGenerated, setUsernameGenerated] = useState(false);

    // Watch para generar username automático
    const nombre = watch("nombre");
    const apellido = watch("apellido");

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

    // ============================================================================
    // EFFECT: Generar username automático
    // ============================================================================
    useEffect(() => {
        const currentUsername = watch("username");

        if (nombre && apellido && (!usernameGenerated || !currentUsername)) {
            const timer = setTimeout(() => {
                const autoUsername = generateUsernameFromName(nombre, apellido);
                setValue("username", autoUsername, { shouldValidate: true });
                setUsernameGenerated(true);
            }, 1000);

            return () => clearTimeout(timer);
        }
    }, [nombre, apellido, usernameGenerated, setValue, watch]);

    const currentUsername = watch("username");
    if (!currentUsername && usernameGenerated) {
        setUsernameGenerated(false);
    }

    if (hasLoadedFromStorage && !authLoading) {
        const target = getOnboardingRedirectTarget({
            hasLoadedFromStorage,
            authLoading,
            needsOnboarding,
            user,
            token,
            hasResolvedFirebaseAuth,
        });
        if (target) {
            redirect(target);
        }
    }

    const prevProvinciaRef = useRef(selectedProvincia);
    if (selectedProvincia && selectedProvincia !== prevProvinciaRef.current) {
        prevProvinciaRef.current = selectedProvincia;
        setValue("provincia", selectedProvincia, { shouldValidate: true });
    }

    const prevLocalidadRef = useRef(selectedLocalidad);
    if (selectedLocalidad && selectedLocalidad !== prevLocalidadRef.current) {
        prevLocalidadRef.current = selectedLocalidad;
        setValue("localidad", selectedLocalidad, { shouldValidate: true });
    }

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
        
        // Location state
        provinciaOptions,
        localidadOptions,
        selectedProvincia,
        selectedLocalidad,
        setSelectedProvincia,
        setSelectedLocalidad,
        locationsLoading,
        
        // Handlers
        handleLogout,
    };
};

