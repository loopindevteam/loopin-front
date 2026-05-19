"use client";
<<<<<<< Updated upstream

import { User, Hash, Calendar, AlertTriangle, X } from "lucide-react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Button from "@/components/ui/buttons/Button";
import FormInput from "@/components/ui/inputs/FormInput";
import { useOnboardingHooks, onboardingSchema, OnboardingData } from "@/hooks/useOnboardingHooks";
import { useState } from "react";
=======
import { User, Hash, Phone, MapPin, Calendar, Building, CheckCircle, AtSign } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Button from "@/components/ui/buttons/Button";
import Input from "@/components/ui/inputs/Input";
import { Select } from "@/components/ui/inputs/Select";
import { useLocationForm } from "@/hooks/useLocationForm";
import { useState, useEffect } from "react";
import SpinnerButton from "@/components/SpinnerButton";
import { useRouter } from "next/navigation";
import { z } from "zod";
>>>>>>> Stashed changes
import { createUser } from "@/api/usuariosFetch";
import toast from "react-hot-toast";
import { useAuth } from "@/hooks/useAuth";
import SpinnerLoader from "@/components/ui/SpinerLoader";
import { logger } from "@/utils/logger";
<<<<<<< Updated upstream
import { AuthLayout } from "@/components/auth/AuthLayout";
=======
import { authCookies } from "@/utils/authCookies";

const onboardingSchema = z.object({
    nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
    apellido: z.string().min(2, "El apellido debe tener al menos 2 caracteres"),
    username: z.string()
        .min(3, "El username debe tener al menos 3 caracteres")
        .max(20, "El username no puede tener más de 20 caracteres")
        .regex(/^[a-zA-Z0-9_]+$/, "Solo letras, números y guiones bajos"),
    dni: z.string().min(7, "El DNI debe tener al menos 7 dígitos").max(8, "El DNI no puede tener más de 8 dígitos"),
    celular: z.string().min(10, "El celular debe tener al menos 10 dígitos"),
    provincia: z.number().min(1, "Selecciona una provincia"),
    localidad: z.number().min(1, "Selecciona una localidad"),
    fechaNacimiento: z.string().min(1, "La fecha de nacimiento es requerida"),
});

type OnboardingData = z.infer<typeof onboardingSchema>;
>>>>>>> Stashed changes

export default function OnboardingPage() {
    const { completeOnboarding, token, user } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [showConfirmacionDni, setShowConfirmacionDni] = useState(false);
    const [pendingFormData, setPendingFormData] = useState<OnboardingData | null>(null);

    const {
        control,
        handleSubmit,
        formState: { errors, isValid },
        setValue,
        watch,
    } = useForm<OnboardingData>({
        resolver: zodResolver(onboardingSchema),
        mode: "onChange"
    });

<<<<<<< Updated upstream
    const {
        authLoading,
        needsOnboarding,
        hasLoadedFromStorage,
        locationsLoading,
        handleLogout,
    } = useOnboardingHooks({ setValue, watch });
=======
    // Watch para generar username automático
    const nombre = watch("nombre");
    const apellido = watch("apellido");

    // ============================================================================
    // EFFECTS
    // ============================================================================

    // Generar username automático basado en nombre y apellido
    useEffect(() => {
        if (nombre && apellido) {
            const autoUsername = `${nombre}${apellido}`.toLowerCase().replace(/\s+/g, '').replace(/[^a-zA-Z0-9_]/g, '');
            setValue("username", autoUsername, { shouldValidate: true });
        }
    }, [nombre, apellido, setValue]);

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
>>>>>>> Stashed changes

    // ============================================================================
    // HANDLER: Submit real (crear usuario + completar onboarding)
    // ============================================================================
    const submitCrearUsuario = async (formData: OnboardingData) => {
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

<<<<<<< Updated upstream
            // Estructura de datos para la API (solo nombre, apellido, dni, nacimiento, username)
            const dataToSave = {
                usuario: {
                    usu_username: formData.username,
                    usu_dni: formData.dni
=======
            // Estructura de datos para la API con el username del usuario
            const dataToSave = {
                usuario: {
                    usu_username: formData.username,
                    usu_cel: formData.celular,
                    usu_dni: formData.dni,
                    usu_loc_id: formData.localidad
>>>>>>> Stashed changes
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

<<<<<<< Updated upstream
            // Resetear campos en caso de error general
            if (generalErrorMessage.toLowerCase().includes('dni')) {
                setValue("dni", "", { shouldValidate: false });
            }
            if (generalErrorMessage.toLowerCase().includes('username') || generalErrorMessage.toLowerCase().includes('usuario')) {
                setValue("username", "", { shouldValidate: false });
=======
            setTimeout(async () => {
                await handleLogout();
            }, 2000);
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
>>>>>>> Stashed changes
            }

        } finally {
            setIsLoading(false);
            if (typeof window !== 'undefined') {
                sessionStorage.removeItem('__logout_in_progress__');
            }
        }
    };

<<<<<<< Updated upstream
    // Abrir modal de confirmación de DNI antes de enviar
    const onSubmit = (formData: OnboardingData) => {
        setPendingFormData(formData);
        setShowConfirmacionDni(true);
    };

    const onConfirmarDni = () => {
        if (pendingFormData) {
            setShowConfirmacionDni(false);
            submitCrearUsuario(pendingFormData);
            setPendingFormData(null);
        }
    };

    const onRevisarDni = () => {
        setShowConfirmacionDni(false);
        setPendingFormData(null);
    };

=======
>>>>>>> Stashed changes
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
<<<<<<< Updated upstream
        <AuthLayout
            mobileTitle="¡Último paso!"
            mobileSubtitle="Completá tu perfil para empezar a acumular puntos"
            desktopTitle="¡Último paso!"
            desktopSubtitle="Completá tu perfil para empezar a acumular puntos"
        >
            {/* Modal confirmación DNI antes de crear usuario */}
            {showConfirmacionDni && pendingFormData && (
                <div
                    className="fixed inset-0 z-[10001] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                    onClick={onRevisarDni}
                >
                    <div
                        className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 relative border border-gray-100"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={onRevisarDni}
                            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                            aria-label="Cerrar"
                        >
                            <X size={20} />
                        </button>
                        <div className="flex flex-col items-center text-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                                <AlertTriangle className="w-6 h-6 text-amber-600" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900">
                                    ¿El DNI es correcto?
                                </h3>
                                <p className="text-sm text-gray-600 mt-1">
                                    Revisá bien el DNI antes de continuar. No podrás modificarlo después de crear tu perfil.
                                </p>
                            </div>
                            <div className="w-full bg-gray-50 rounded-xl px-4 py-3">
                                <p className="text-xs text-gray-500 mb-0.5">DNI a registrar</p>
                                <p className="text-xl font-mono font-semibold text-[var(--violet)]">
                                    {pendingFormData.dni}
                                </p>
                            </div>
                            <div className="flex gap-3 w-full mt-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    fullWidth
                                    size="sm"
                                    rounded="lg"
                                    onClick={onRevisarDni}
                                    className="h-11"
                                >
                                    Revisar
                                </Button>
                                <Button
                                    type="button"
                                    variant="primary"
                                    fullWidth
                                    size="sm"
                                    rounded="lg"
                                    onClick={onConfirmarDni}
                                    className="h-11"
                                >
                                    Confirmar y continuar
                                </Button>
                            </div>
                        </div>
                    </div>
=======
        <div className=" bg-gradient-to-br from-[var(--violet-50)] to-white flex items-center justify-center p-6">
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

            <div className="w-full max-w-4xl mx-auto bg-white rounded-3xl shadow-2xl z-10 h-full flex flex-col justify-center">
                <div className="p-8">
                    {/* Header */}
                    <div className="text-center mb-6">
                        <div className="w-16 h-16 bg-[var(--violet)]/10 rounded-full flex items-center justify-center mx-auto mb-2">
                            <CheckCircle className="w-8 h-8 text-[var(--violet)]" />
                        </div>
                        <h2 className="text-3xl font-bold text-[var(--violet)] mb-2">
                            ¡Último paso!
                        </h2>
                        <p className="text-gray-600 text-lg mb-1">
                            Completa tu perfil para empezar a acumular puntos
                        </p>
                        <p className="text-sm text-gray-500">
                            Hola{" "}
                            <span className="font-semibold text-[var(--violet)]">
                                {user?.email}
                            </span>
                            , necesitamos algunos datos más para crear tu cuenta.
                        </p>
                    </div>

                    {/* Formulario */}
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        {/* Nombre y Apellido */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-[var(--violet)] mb-2">
                                    Nombre
                                </label>
                                <Input
                                    {...register("nombre")}
                                    type="text"
                                    placeholder="Tu nombre"
                                    icon={<User size={16} />}
                                    variant={errors.nombre ? "error" : "default"}
                                />
                                {errors.nombre && (
                                    <p className="text-red-500 text-xs mt-1">
                                        {errors.nombre.message}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-[var(--violet)] mb-2">
                                    Apellido
                                </label>
                                <Input
                                    {...register("apellido")}
                                    type="text"
                                    placeholder="Tu apellido"
                                    icon={<User size={16} />}
                                    variant={errors.apellido ? "error" : "default"}
                                />
                                {errors.apellido && (
                                    <p className="text-red-500 text-xs mt-1">
                                        {errors.apellido.message}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Username */}
                        <div>
                            <label className="block text-sm font-semibold text-[var(--violet)] mb-2">
                                Username
                            </label>
                            <Input
                                {...register("username")}
                                type="text"
                                placeholder="Tu nombre de usuario único"
                                icon={<AtSign size={16} />}
                                variant={errors.username ? "error" : "default"}
                            />
                            {errors.username && (
                                <p className="text-red-500 text-xs mt-1">
                                    {errors.username.message}
                                </p>
                            )}
                            <p className="text-xs text-gray-500 mt-1">
                                Se genera automáticamente, pero puedes modificarlo
                            </p>
                        </div>

                        {/* DNI y Celular */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-[var(--violet)] mb-2">
                                    DNI
                                </label>
                                <Input
                                    {...register("dni")}
                                    type="text"
                                    placeholder="12345678"
                                    icon={<Hash size={16} />}
                                    variant={errors.dni ? "error" : "default"}
                                />
                                {errors.dni && (
                                    <p className="text-red-500 text-xs mt-1">
                                        {errors.dni.message}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-[var(--violet)] mb-2">
                                    Celular
                                </label>
                                <Input
                                    {...register("celular")}
                                    type="text"
                                    placeholder="11 1234 5678"
                                    icon={<Phone size={16} />}
                                    variant={errors.celular ? "error" : "default"}
                                />
                                {errors.celular && (
                                    <p className="text-red-500 text-xs mt-1">
                                        {errors.celular.message}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Fecha de Nacimiento */}
                        <div>
                            <label className="block text-sm font-semibold text-[var(--violet)] mb-2">
                                Fecha de nacimiento
                            </label>
                            <Input
                                {...register("fechaNacimiento")}
                                type="date"
                                icon={<Calendar size={16} />}
                                variant={errors.fechaNacimiento ? "error" : "default"}
                            />
                            {errors.fechaNacimiento && (
                                <p className="text-red-500 text-xs mt-1">
                                    {errors.fechaNacimiento.message}
                                </p>
                            )}
                        </div>

                        {/* Provincia y Localidad */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="w-full">
                                <label className="block text-sm font-semibold text-[var(--violet)] mb-2">
                                    Provincia
                                </label>
                                <Select
                                    {...register("provincia", { valueAsNumber: true })}
                                    options={provinciaOptions}
                                    placeholder="Seleccionar provincia..."
                                    icon={<Building size={16} />}
                                    error={errors.provincia?.message}
                                    variant="input"
                                    onCustomChange={(value) => {
                                        setSelectedProvincia(
                                            typeof value === "number"
                                                ? value
                                                : parseInt(value.toString())
                                        );
                                    }}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-[var(--violet)] mb-2">
                                    Localidad
                                </label>
                                <Select
                                    {...register("localidad", { valueAsNumber: true })}
                                    options={localidadOptions}
                                    placeholder={
                                        selectedProvincia
                                            ? "Seleccionar localidad..."
                                            : "Primero selecciona una provincia"
                                    }
                                    icon={<MapPin size={16} />}
                                    error={errors.localidad?.message}
                                    variant="input"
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
                        <div className="pt-6 flex items-center justify-center w-full gap-3">
                            <Button
                                type="button"
                                onClick={handleLogout}
                                variant="outline"
                                fullWidth
                                size="md"
                                rounded="full"
                                disabled={isLoading}
                            >
                                Cerrar sesión
                            </Button>
                            <Button
                                type="submit"
                                variant="primary"
                                fullWidth
                                size="md"
                                rounded="full"
                                disabled={isLoading || !isValid}
                                className="shadow-lg"
                            >
                                {isLoading ? (
                                    <div className="flex items-center justify-center space-x-2">
                                        <SpinnerButton />
                                        <span>Completando perfil...</span>
                                    </div>
                                ) : (
                                    "Completar perfil"
                                )}
                            </Button>
                        </div>
                    </form>
>>>>>>> Stashed changes
                </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 w-full">
                {/* Nombre y Apellido */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Controller
                        control={control}
                        name="nombre"
                        render={({ field }) => (
                            <FormInput
                                {...field}
                                type="text"
                                placeholder="Tu nombre"
                                icon={<User size={18} />}
                                label="Nombre"
                                error={errors.nombre?.message}
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="apellido"
                        render={({ field }) => (
                            <FormInput
                                {...field}
                                type="text"
                                placeholder="Tu apellido"
                                icon={<User size={18} />}
                                label="Apellido"
                                error={errors.apellido?.message}
                            />
                        )}
                    />
                </div>

                {/* DNI, Confirmar DNI y Fecha */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Controller
                        control={control}
                        name="dni"
                        render={({ field }) => (
                            <FormInput
                                {...field}
                                type="text"
                                placeholder="12345678"
                                icon={<Hash size={18} />}
                                label="DNI"
                                error={errors.dni?.message}
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="dniConfirmacion"
                        render={({ field }) => (
                            <FormInput
                                {...field}
                                type="text"
                                placeholder="12345678"
                                icon={<Hash size={18} />}
                                label="Confirmar DNI"
                                error={errors.dniConfirmacion?.message}
                            />
                        )}
                    />
                </div>
                <Controller
                    control={control}
                    name="fechaNacimiento"
                    render={({ field }) => (
                        <FormInput
                            {...field}
                            type="date"
                            icon={<Calendar size={18} />}
                            label="Fecha nac."
                            error={errors.fechaNacimiento?.message}
                        />
                    )}
                />

                {/* Botones */}
                <div className="flex flex-col md:flex-row gap-2 mt-2">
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
                        <span className="text-sm">Salir</span>
                    </Button>
                </div>
            </form>
        </AuthLayout>
    );
}
