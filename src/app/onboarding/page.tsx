"use client";

import { User, Hash, Calendar } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Button from "@/components/ui/buttons/Button";
import FormInput from "@/components/ui/inputs/FormInput";
import { useOnboardingHooks, onboardingSchema, OnboardingData } from "@/hooks/useOnboardingHooks";
import { useState } from "react";
import { createUser } from "@/api/usuariosFetch";
import toast from "react-hot-toast";
import { useAuth } from "@/hooks/useAuth";
import SpinnerLoader from "@/components/ui/SpinerLoader";
import { logger } from "@/utils/logger";
import { AuthLayout } from "@/components/auth/AuthLayout";

export default function OnboardingPage() {
    const { completeOnboarding, token, user } = useAuth();
    const [isLoading, setIsLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors, isValid },
        setValue,
        watch,
    } = useForm<OnboardingData>({
        resolver: zodResolver(onboardingSchema),
        mode: "onChange"
    });

    const {
        authLoading,
        needsOnboarding,
        hasLoadedFromStorage,
        locationsLoading,
        handleLogout,
    } = useOnboardingHooks({ setValue, watch });

    // ============================================================================
    // HANDLER: Submit del formulario
    // ============================================================================
    const onSubmit = async (formData: OnboardingData) => {
        if (!token || !user) {
            toast.error("Error de sesión. Inicia sesión nuevamente");
            await handleLogout();
            return;
        }

        setIsLoading(true);
        const toastId = toast.loading("Completando tu perfil...");

        try {
            // Formatear fecha de nacimiento
            const fechaNacimiento = new Date(formData.fechaNacimiento).toISOString().split('T')[0];

            // Estructura de datos para la API
            const dataToSave = {
                usuario: {
                    usu_username: formData.username,
                    usu_cel: formData.celular || null,
                    usu_dni: formData.dni,
                    usu_loc_id: formData.localidad || null
                },
                cliente: {
                    cli_nom: formData.nombre,
                    cli_ape: formData.apellido,
                    cli_fecha_nac: fechaNacimiento
                }
            };

            logger.log("📤 Enviando datos de usuario:", dataToSave);

            // 🔥 PASO 1: CREAR USUARIO EN BD
            const res = await createUser(dataToSave, token);

            if (!res.ok) {
                const errorMessage = res.data?.detail || res.data?.error || res.data?.message || "Error desconocido al crear el usuario";
                logger.error("❌ Error creando usuario en BD:", errorMessage);

                toast.error(errorMessage, {
                    id: toastId,
                    duration: 5000
                });

                // Resetear campos que pueden estar duplicados
                if (errorMessage.toLowerCase().includes('dni')) {
                    setValue("dni", "", { shouldValidate: false });
                }
                if (errorMessage.toLowerCase().includes('username') || errorMessage.toLowerCase().includes('usuario')) {
                    setValue("username", "", { shouldValidate: false });
                }

                return;
            }

            logger.log("✅ Usuario creado en BD exitosamente");

            // 🔥 PASO 2: COMPLETAR ONBOARDING
            try {
                logger.log("🔄 Ejecutando completeOnboarding...");
                await completeOnboarding();
                logger.log("✅ CompleteOnboarding ejecutado exitosamente");

                toast.success("¡Perfil completado exitosamente! Bienvenido a Loopin", {
                    id: toastId,
                    duration: 2000
                });

                logger.log("🔄 Onboarding completado - esperando redirección automática del AuthContext");

            } catch (onboardingError: unknown) {
                logger.error("❌ Error en completeOnboarding:", onboardingError);
                const onboardingErrorMessage = onboardingError instanceof Error ? onboardingError.message : "Error al finalizar el proceso";
                toast.error(onboardingErrorMessage, {
                    id: toastId,
                    duration: 5000
                });
                return;
            }

        } catch (error: unknown) {
            logger.error("❌ Error general en onboarding:", error);
            const generalErrorMessage = error instanceof Error ? error.message : 'Error inesperado al completar el perfil';
            toast.error(generalErrorMessage, {
                id: toastId,
                duration: 5000
            });

            // Resetear campos en caso de error general
            if (generalErrorMessage.toLowerCase().includes('dni')) {
                setValue("dni", "", { shouldValidate: false });
            }
            if (generalErrorMessage.toLowerCase().includes('username') || generalErrorMessage.toLowerCase().includes('usuario')) {
                setValue("username", "", { shouldValidate: false });
            }

        } finally {
            setIsLoading(false);
        }
    };

    // ============================================================================
    // RENDERS CONDICIONALES
    // ============================================================================

    // Loading mientras se verifica el estado
    if (!hasLoadedFromStorage || authLoading) {
        return (
            <div className="h-screen bg-gradient-to-br from-[var(--violet-50)] to-white flex items-center justify-center p-6">
                <div className="text-center">
                    <SpinnerLoader color="text-[var(--violet)]" size="h-8 w-8" />
                    <p className="mt-4 text-[var(--violet)] font-semibold">Cargando...</p>
                </div>
            </div>
        );
    }

    // Si no necesita onboarding, mostrar mensaje
    if (!needsOnboarding) {
        return (
            <div className="h-screen flex items-center justify-center">
                <div className="text-center">
                    <SpinnerLoader />
                    <p className="text-[var(--violet)] text-lg font-semibold">Redirigiendo...</p>
                </div>
            </div>
        );
    }

    // Loading mientras cargan las ubicaciones
    if (locationsLoading) {
        return (
            <AuthLayout
                mobileTitle="¡Último paso!"
                mobileSubtitle="Completá tu perfil para empezar a acumular puntos"
                desktopTitle="¡Último paso!"
                desktopSubtitle="Completá tu perfil para empezar a acumular puntos"
            >
                <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                        <SpinnerLoader color="text-[var(--violet)]" size="h-8 w-8" />
                        <p className="mt-4 text-[var(--violet)] text-lg font-semibold">
                            Cargando...
                        </p>
                    </div>
                </div>
            </AuthLayout>
        );
    }

    // ============================================================================
    // RENDER PRINCIPAL
    // ============================================================================

    return (
        <AuthLayout
            mobileTitle="¡Último paso!"
            mobileSubtitle="Completá tu perfil para empezar a acumular puntos"
            desktopTitle="¡Último paso!"
            desktopSubtitle="Completá tu perfil para empezar a acumular puntos"
        >
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 w-full">
                {/* Nombre y Apellido */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <FormInput
                        {...register("nombre")}
                        type="text"
                        placeholder="Tu nombre"
                        icon={<User size={18} />}
                        label="Nombre"
                        error={errors.nombre?.message}
                    />
                    <FormInput
                        {...register("apellido")}
                        type="text"
                        placeholder="Tu apellido"
                        icon={<User size={18} />}
                        label="Apellido"
                        error={errors.apellido?.message}
                    />
                </div>

                {/* DNI, Confirmar DNI y Fecha */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <FormInput
                        {...register("dni")}
                        type="text"
                        placeholder="12345678"
                        icon={<Hash size={18} />}
                        label="DNI"
                        error={errors.dni?.message}
                    />
                    <FormInput
                        {...register("dniConfirmacion")}
                        type="text"
                        placeholder="12345678"
                        icon={<Hash size={18} />}
                        label="Confirmar DNI"
                        error={errors.dniConfirmacion?.message}
                    />
                </div>
                <FormInput
                    {...register("fechaNacimiento")}
                    type="date"
                    icon={<Calendar size={18} />}
                    label="Fecha nac."
                    error={errors.fechaNacimiento?.message}
                />

                {/* Botones */}
                <div className="flex flex-col md:flex-row gap-2 mt-2">
                    <Button
                        type="button"
                        onClick={handleLogout}
                        variant="outline"
                        fullWidth
                        size="sm"
                        rounded="lg"
                        disabled={isLoading}
                        className="h-12"
                    >
                        <span className="text-sm">Cerrar sesión</span>
                    </Button>
                    <Button
                        type="submit"
                        variant="primary"
                        fullWidth
                        size="sm"
                        rounded="lg"
                        disabled={isLoading || !isValid}
                        className="h-12 shadow-sm"
                    >
                        {isLoading ? (
                            <div className="flex items-center justify-center gap-2">
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                <span className="text-sm">Completando...</span>
                            </div>
                        ) : (
                            <span className="text-sm">Completar perfil</span>
                        )}
                    </Button>
                </div>
            </form>
        </AuthLayout>
    );
}
