import { useEffect, useCallback } from "react";
import { UseFormSetValue, UseFormWatch } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useLocationForm } from "./useLocationForm";
import { useAuth } from "./useAuth";
import toast from "react-hot-toast";
import { logger } from "@/utils/logger";
import { z } from "zod";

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
    const router = useRouter();
    const {
        isLoading: authLoading,
        needsOnboarding,
        user,
        token,
        hasLoadedFromStorage,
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

    // Watch para generar username automático
    const nombre = watch("nombre");
    const apellido = watch("apellido");

    // ============================================================================
    // HANDLER: Logout
    // ============================================================================
    const handleLogout = useCallback(async () => {
        try {
            logger.log("🚪 Cerrando sesión desde onboarding");
            
            if (typeof window !== 'undefined') {
                sessionStorage.setItem('__logout_in_progress__', 'true');
            }

            await logout();
        } catch (error) {
            logger.error("❌ Error en logout, forzando redirección:", error);

            try {
                const { authCookies } = await import("@/utils/authCookies");
                authCookies.clearAuth();
                if (typeof window !== 'undefined') {
                    sessionStorage.clear();
                }
            } catch (storageError) {
                logger.error("❌ Error limpiando storage:", storageError);
            }

            window.location.href = "/login";
        } finally {
            if (typeof window !== 'undefined') {
                sessionStorage.removeItem('__logout_in_progress__');
            }
        }
    }, [logout]);

    // ============================================================================
    // EFFECT: Generar username automático (siempre válido para schema)
    // ============================================================================
    useEffect(() => {
        const timer = setTimeout(() => {
            if (!nombre || !apellido) {
                setValue("username", "", { shouldValidate: true });
                return;
            }

            const normalizedBase = `${nombre}${apellido}`
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .toLowerCase()
                .replace(/\s+/g, "")
                .replace(/[^a-z0-9_]/g, "");

            const suffix = String(Math.floor(Math.random() * 900) + 100);
            const maxBaseLength = 20 - suffix.length;
            const safeBase = (normalizedBase || "user").slice(0, maxBaseLength);
            const autoUsername = `${safeBase}${suffix}`;

            setValue("username", autoUsername, { shouldValidate: true });
        }, 250);

        return () => clearTimeout(timer);
    }, [nombre, apellido, setValue]);

    // ============================================================================
    // EFFECT: Validar acceso a onboarding
    // ============================================================================
    useEffect(() => {
        if (!hasLoadedFromStorage || authLoading) {
            return;
        }

        if (!needsOnboarding) {
            logger.log("❌ Usuario no necesita onboarding, redirigiendo");
            router.push("/login");
            return;
        }

        if (!user || !token) {
            logger.log("❌ Sin usuario o token para onboarding, redirigiendo a login");
            router.push("/login");
            return;
        }

        if (!user.emailVerified) {
            logger.log("❌ Email no verificado, redirigiendo a login");
            router.push("/login");
            return;
        }

        logger.log("✅ Usuario válido para onboarding:", user.email);
    }, [hasLoadedFromStorage, authLoading, needsOnboarding, user, token, router]);

    // ============================================================================
    // EFFECT: Timeout de emergencia
    // ============================================================================
    useEffect(() => {
        if (!hasLoadedFromStorage || authLoading) {
            return;
        }

        const emergencyTimeout = setTimeout(() => {
            logger.log("🚨 Timeout de emergencia en onboarding - redirigiendo al login");
            toast.error("Sesión expirada. Volviendo al login...", { duration: 3000 });
            handleLogout();
        }, 10 * 60 * 1000); // 10 minutos

        return () => clearTimeout(emergencyTimeout);
    }, [hasLoadedFromStorage, authLoading, handleLogout]);

    // ============================================================================
    // EFFECT: Manejo de conexión online/offline
    // ============================================================================
    useEffect(() => {
        const handleOnline = () => {
            logger.log("🌐 Conexión restaurada");
        };

        const handleOffline = () => {
            logger.log("🚫 Conexión perdida");
            toast.error("Conexión perdida. Verificá tu internet.", { duration: 5000 });
        };

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    // ============================================================================
    // EFFECT: Sincronizar provincia con react-hook-form
    // ============================================================================
    useEffect(() => {
        if (selectedProvincia) {
            setValue("provincia", selectedProvincia, { shouldValidate: true });
        }
    }, [selectedProvincia, setValue]);

    // ============================================================================
    // EFFECT: Sincronizar localidad con react-hook-form
    // ============================================================================
    useEffect(() => {
        if (selectedLocalidad) {
            setValue("localidad", selectedLocalidad, { shouldValidate: true });
        }
    }, [selectedLocalidad, setValue]);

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

