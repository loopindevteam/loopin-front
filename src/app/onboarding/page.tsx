"use client";

import { User, Hash, Phone, MapPin, Calendar, Building, CheckCircle, AtSign } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Button from "@/components/ui/buttons/Button";
import Input from "@/components/ui/inputs/Input";
import { Select } from "@/components/ui/inputs/Select";
import { useLocationForm } from "@/hooks/useLocationForm";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { createUser } from "@/api/usuariosFetch";
import toast from "react-hot-toast";
import { useAuth } from "@/hooks/useAuth";
import SpinnerLoader from "@/components/ui/SpinerLoader";
import { logger } from "@/utils/logger";
import { authCookies } from "@/utils/authCookies";

const onboardingSchema = z.object({
    nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
    apellido: z.string().min(2, "El apellido debe tener al menos 2 caracteres"),
    username: z.string()
        .min(3, "El username debe tener al menos 3 caracteres")
        .max(20, "El username no puede tener más de 20 caracteres")
        .regex(/^[a-zA-Z0-9_]+$/, "Solo letras, números y guiones bajos"),
    dni: z.string().min(7, "El DNI debe tener al menos 7 dígitos").max(9, "El DNI no puede tener más de 8 dígitos"),
    dniConfirmacion: z.string().min(1, "Confirma tu DNI"),
    celular: z.string().min(10, "El celular debe tener al menos 10 dígitos"),
    provincia: z.number().min(1, "Selecciona una provincia"),
    localidad: z.number().min(1, "Selecciona una localidad"),
    fechaNacimiento: z.string().min(1, "La fecha de nacimiento es requerida"),
}).refine((data) => data.dni === data.dniConfirmacion, {
    message: "Los DNI no coinciden",
    path: ["dniConfirmacion"],
});

type OnboardingData = z.infer<typeof onboardingSchema>;

export default function OnboardingPage() {
    const router = useRouter();
    const {
        isLoading: authLoading,
        needsOnboarding,
        user,
        token,
        hasLoadedFromStorage,
        logout,
        completeOnboarding
    } = useAuth();

    const [isLoading, setIsLoading] = useState(false);

    // ============================================================================
    // HOOKS PARA UBICACIONES
    // ============================================================================

    const {
        provinciaOptions,
        localidadOptions,
        selectedProvincia,
        selectedLocalidad,
        setSelectedProvincia,
        setSelectedLocalidad,
        isLoading: locationsLoading,
    } = useLocationForm();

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

    // Watch para generar username automático
    const nombre = watch("nombre");
    const apellido = watch("apellido");

    // ============================================================================
    // EFFECTS
    // ============================================================================

    // Estado para controlar si ya se generó el username
    const [usernameGenerated, setUsernameGenerated] = useState(false);

    // Generar username automático cuando termine de tipear apellido
    useEffect(() => {
        const currentUsername = watch("username");

        if (nombre && apellido && (!usernameGenerated || !currentUsername)) {
            // Usar un timeout para detectar cuando terminó de tipear
            const timer = setTimeout(() => {
                const baseUsername = `${nombre}${apellido}`.toLowerCase().replace(/\s+/g, '').replace(/[^a-zA-Z0-9_]/g, '');
                const randomNumbers = Math.floor(Math.random() * 900) + 100;
                const autoUsername = `${baseUsername}${randomNumbers}`;
                setValue("username", autoUsername, { shouldValidate: true });
                setUsernameGenerated(true);
            }, 1000); // Espera 1 segundo después de dejar de tipear

            return () => clearTimeout(timer);
        }

        // Si el campo username está vacío, permitir regenerar
        if (!currentUsername && usernameGenerated) {
            setUsernameGenerated(false);
        }
    }, [nombre, apellido, usernameGenerated, setValue, watch]);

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

        // Verificar email verificado
        if (!user.emailVerified) {
            logger.log("❌ Email no verificado, redirigiendo a login");
            router.push("/login");
            return;
        }

        logger.log("✅ Usuario válido para onboarding:", user.email);
    }, [hasLoadedFromStorage, authLoading, needsOnboarding, user, token, router]);

    useEffect(() => {
        if (!hasLoadedFromStorage || authLoading) {
            return;
        }

        // Timeout de emergencia: si el usuario lleva más de 10 minutos en onboarding, redirigir
        const emergencyTimeout = setTimeout(() => {
            logger.log("🚨 Timeout de emergencia en onboarding - redirigiendo al login");
            toast.error("Sesión expirada. Volviendo al login...", { duration: 3000 });
            handleLogout();
        }, 10 * 60 * 1000); // 10 minutos

        return () => clearTimeout(emergencyTimeout);
    }, [hasLoadedFromStorage, authLoading]);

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

    // Sincronizar selects con react-hook-form
    useEffect(() => {
        if (selectedProvincia) {
            setValue("provincia", selectedProvincia, { shouldValidate: true });
        }
    }, [selectedProvincia, setValue]);

    useEffect(() => {
        if (selectedLocalidad) {
            setValue("localidad", selectedLocalidad, { shouldValidate: true });
        }
    }, [selectedLocalidad, setValue]);

    // ============================================================================
    // HANDLERS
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

            // Estructura de datos para la API con el username del usuario
            const dataToSave = {
                usuario: {
                    usu_username: formData.username,
                    usu_cel: formData.celular,
                    usu_dni: formData.dni,
                    usu_loc_id: formData.localidad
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
                // 🔥 EXTRAER MENSAJE DE ERROR DEL ENDPOINT
                const errorMessage = res.data?.detail || res.data?.error || res.data?.message || "Error desconocido al crear el usuario";

                logger.error("❌ Error creando usuario en BD:", errorMessage);

                // 🔥 MOSTRAR ERROR ESPECÍFICO SIN REDIRIGIR
                toast.error(errorMessage, {
                    id: toastId,
                    duration: 5000
                });

                // 🔥 RESETEAR CAMPOS QUE PUEDEN ESTAR DUPLICADOS
                if (errorMessage.toLowerCase().includes('dni')) {
                    setValue("dni", "", { shouldValidate: false });
                }
                if (errorMessage.toLowerCase().includes('username') || errorMessage.toLowerCase().includes('usuario')) {
                    setValue("username", "", { shouldValidate: false });
                }
                if (errorMessage.toLowerCase().includes('celular') || errorMessage.toLowerCase().includes('teléfono')) {
                    setValue("celular", "", { shouldValidate: false });
                }

                return; // 🔥 NO REDIRIGIR - MANTENER EN LA PÁGINA
            }

            logger.log("✅ Usuario creado en BD exitosamente");

            // 🔥 PASO 2: COMPLETAR ONBOARDING Y DEJAR QUE AUTHCONTEXT MANEJE TODO
            try {
                logger.log("🔄 Ejecutando completeOnboarding...");
                await completeOnboarding();
                logger.log("✅ CompleteOnboarding ejecutado exitosamente");

                // ✅ TODO SALIÓ BIEN - MOSTRAR MENSAJE Y DEJAR QUE AUTHCONTEXT REDIRIJA
                toast.success("¡Perfil completado exitosamente! Bienvenido a Loopin", {
                    id: toastId,
                    duration: 2000
                });

                // 🎯 NO REDIRIGIR MANUALMENTE - dejar que AuthContext y sus useEffect manejen la redirección
                logger.log("🔄 Onboarding completado - esperando redirección automática del AuthContext");

            } catch (onboardingError: any) {
                logger.error("❌ Error en completeOnboarding:", onboardingError);

                // 🔥 MOSTRAR ERROR ESPECÍFICO SIN REDIRIGIR
                const onboardingErrorMessage = onboardingError?.message || "Error al finalizar el proceso";
                toast.error(onboardingErrorMessage, {
                    id: toastId,
                    duration: 5000
                });
                return; // 🔥 NO REDIRIGIR - MANTENER EN LA PÁGINA
            }

        } catch (error: any) {
            logger.error("❌ Error general en onboarding:", error);

            // 🔥 MOSTRAR ERROR ESPECÍFICO SIN REDIRIGIR
            const generalErrorMessage = error?.message || 'Error inesperado al completar el perfil';
            toast.error(generalErrorMessage, {
                id: toastId,
                duration: 5000
            });

            // 🔥 RESETEAR CAMPOS EN CASO DE ERROR GENERAL (opcional)
            // Solo si el error sugiere problemas de validación
            if (generalErrorMessage.toLowerCase().includes('dni')) {
                setValue("dni", "", { shouldValidate: false });
            }
            if (generalErrorMessage.toLowerCase().includes('username') || generalErrorMessage.toLowerCase().includes('usuario')) {
                setValue("username", "", { shouldValidate: false });
            }
            if (generalErrorMessage.toLowerCase().includes('celular') || generalErrorMessage.toLowerCase().includes('teléfono')) {
                setValue("celular", "", { shouldValidate: false });
            }

        } finally {
            setIsLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            logger.log("🚪 Cerrando sesión desde onboarding");
            setIsLoading(true);

            // 🔥 MARCAR LOGOUT EN PROGRESO INMEDIATAMENTE
            if (typeof window !== 'undefined') {
                sessionStorage.setItem('__logout_in_progress__', 'true');
            }

            await logout();

        } catch (error) {
            logger.error("❌ Error en logout, forzando redirección:", error);

            // Limpiar storage manualmente si falla el logout
            try {
                authCookies.clearAuth();
                if (typeof window !== 'undefined') {
                    sessionStorage.clear();
                }
            } catch (storageError) {
                logger.error("❌ Error limpiando storage:", storageError);
            }

            // Forzar redirección inmediata
            window.location.href = "/login";
        } finally {
            setIsLoading(false);
            if (typeof window !== 'undefined') {
                sessionStorage.removeItem('__logout_in_progress__');
            }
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
            <div className="h-screen bg-gradient-to-br from-[var(--violet-50)] to-white flex items-center justify-center p-6">
                <div className="w-full max-w-md mx-auto bg-white rounded-3xl shadow-2xl p-8">
                    <div className="text-center">
                        <SpinnerLoader color="text-[var(--violet)]" size="h-8 w-8" />
                        <p className="mt-4 text-[var(--violet)] text-lg font-semibold">
                            Cargando...
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    // ============================================================================
    // RENDER PRINCIPAL
    // ============================================================================

    return (
        <div className="min-h-screen bg-gradient-to-br from-[var(--violet-50)] to-white flex items-center justify-center p-4">
            <style jsx>{`
        :root {
          --violet: #8b5cf6;
          --violet-50: #f3f0ff;
          --violet-200: #c4b5fd;
          --rose: #f43f5e;
          --white: #ffffff;
          --black: #1f2937;
          --gray: #9ca3af;
        }
      `}</style>

            {/* Elementos decorativos */}
            <div className="absolute top-20 left-10 w-20 h-20 bg-[var(--rose)]/20 rounded-full animate-pulse"></div>
            <div className="absolute bottom-20 right-10 w-32 h-32 bg-[var(--violet)]/20 rounded-full animate-pulse delay-1000"></div>

            <div className="w-full max-w-sm md:max-w-2xl mx-auto bg-white rounded-2xl shadow-xl z-10 relative h-full max-h-[calc(100vh-2rem)] flex flex-col">
                <div className="p-6 overflow-y-auto flex-1">
                    {/* Header */}
                    <div className="flex flex-col items-center gap-3">
                        <div className="w-12 h-12 bg-[var(--violet)]/10 rounded-full flex items-center justify-center">
                            <CheckCircle className="w-6 h-6 text-[var(--violet)]" />
                        </div>
                        <div className="text-center">
                            <h2 className="text-lg font-bold text-[var(--violet)]">
                                ¡Último paso!
                            </h2>
                            <p className="text-sm text-gray-600">
                                Completá tu perfil para empezar a acumular puntos
                            </p>
                            <p className="text-xs text-gray-500">
                                Hola{" "}
                                <span className="font-semibold text-[var(--violet)]">
                                    {user?.email}
                                </span>
                                , necesitamos algunos datos más.
                            </p>
                        </div>
                    </div>

                    {/* Formulario */}
                    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 mt-6">
                        {/* Nombre, Apellido y Username */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-medium text-[var(--black)]">
                                    Nombre
                                </label>
                                <Input
                                    {...register("nombre")}
                                    type="text"
                                    placeholder="Tu nombre"
                                    icon={<User size={14} />}
                                    variant={errors.nombre ? "error" : "default"}
                                    className="h-9 text-sm"
                                />
                                {errors.nombre && (
                                    <p className="text-red-500 text-xs">
                                        {errors.nombre.message}
                                    </p>
                                )}
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-medium text-[var(--black)]">
                                    Apellido
                                </label>
                                <Input
                                    {...register("apellido")}
                                    type="text"
                                    placeholder="Tu apellido"
                                    icon={<User size={14} />}
                                    variant={errors.apellido ? "error" : "default"}
                                    className="h-9 text-sm"
                                />
                                {errors.apellido && (
                                    <p className="text-red-500 text-xs">
                                        {errors.apellido.message}
                                    </p>
                                )}
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-medium text-[var(--black)]">
                                    Username
                                </label>
                                <Input
                                    {...register("username")}
                                    type="text"
                                    placeholder="username"
                                    icon={<AtSign size={14} />}
                                    variant={errors.username ? "error" : "default"}
                                    className="h-9 text-sm"
                                />
                                {errors.username && (
                                    <p className="text-red-500 text-xs">
                                        {errors.username.message}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* DNI, Celular y Fecha */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-medium text-[var(--black)]">
                                    DNI
                                </label>
                                <Input
                                    {...register("dni")}
                                    type="text"
                                    placeholder="12345678"
                                    icon={<Hash size={14} />}
                                    variant={errors.dni ? "error" : "default"}
                                    className="h-9 text-sm"
                                />
                                {errors.dni && (
                                    <p className="text-red-500 text-xs">
                                        {errors.dni.message}
                                    </p>
                                )}
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-medium text-[var(--black)]">
                                    Confirmar DNI
                                </label>
                                <Input
                                    {...register("dniConfirmacion")}
                                    type="text"
                                    placeholder="12345678"
                                    icon={<Hash size={14} />}
                                    variant={errors.dniConfirmacion ? "error" : "default"}
                                    className="h-9 text-sm"
                                />
                                {errors.dniConfirmacion && (
                                    <p className="text-red-500 text-xs">
                                        {errors.dniConfirmacion.message}
                                    </p>
                                )}
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-medium text-[var(--black)]">
                                    Celular
                                </label>
                                <Input
                                    {...register("celular")}
                                    type="text"
                                    placeholder="1123456789"
                                    icon={<Phone size={14} />}
                                    variant={errors.celular ? "error" : "default"}
                                    className="h-9 text-sm"
                                />
                                {errors.celular && (
                                    <p className="text-red-500 text-xs">
                                        {errors.celular.message}
                                    </p>
                                )}
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-medium text-[var(--black)]">
                                    Fecha nac.
                                </label>
                                <Input
                                    {...register("fechaNacimiento")}
                                    type="date"
                                    icon={<Calendar size={14} />}
                                    variant={errors.fechaNacimiento ? "error" : "default"}
                                    className="h-9 text-sm"
                                />
                                {errors.fechaNacimiento && (
                                    <p className="text-red-500 text-xs">
                                        {errors.fechaNacimiento.message}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Provincia y Localidad */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-medium text-[var(--black)]">
                                    Provincia
                                </label>
                                <Select
                                    {...register("provincia", { valueAsNumber: true })}
                                    options={provinciaOptions}
                                    placeholder="Seleccionar..."
                                    icon={<Building size={14} />}
                                    error={errors.provincia?.message}
                                    variant="input"
                                    className="h-9 text-sm"
                                    onCustomChange={(value) => {
                                        setSelectedProvincia(
                                            typeof value === "number"
                                                ? value
                                                : parseInt(value.toString())
                                        );
                                    }}
                                />
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-medium text-[var(--black)]">
                                    Localidad
                                </label>
                                <Select
                                    {...register("localidad", { valueAsNumber: true })}
                                    options={localidadOptions}
                                    placeholder={
                                        selectedProvincia
                                            ? "Seleccionar..."
                                            : "Primero provincia"
                                    }
                                    icon={<MapPin size={14} />}
                                    error={errors.localidad?.message}
                                    variant="input"
                                    className="h-9 text-sm"
                                    disabled={!selectedProvincia}
                                    onCustomChange={(value) => {
                                        setSelectedLocalidad(
                                            typeof value === "number"
                                                ? value
                                                : parseInt(value.toString())
                                        );
                                    }}
                                />
                            </div>
                        </div>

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
                                className="h-9 border-gray-200"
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
                                className="h-9 shadow-sm"
                            >
                                {isLoading ? (
                                    <div className="flex items-center justify-center gap-2">
                                        <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        <span className="text-sm">Completando...</span>
                                    </div>
                                ) : (
                                    <span className="text-sm">Completar perfil</span>
                                )}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}