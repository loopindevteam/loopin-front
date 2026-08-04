"use client";

import { User, Hash, Calendar, AlertTriangle, X } from "lucide-react";
import { useForm, Controller, Control, FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Button from "@/components/ui/buttons/Button";
import FormInput from "@/components/ui/inputs/FormInput";
import { useOnboardingHooks, onboardingSchema, OnboardingData } from "@/hooks/useOnboardingHooks";
import { useState } from "react";
import { createUser } from "@/api/usuariosFetch";
import toast from "react-hot-toast";
import { useAuth } from "@/hooks/useAuth";
import SpinnerLoader from "@/components/ui/SpinerLoader";
import { AuthLayout } from "@/components/auth/AuthLayout";
import TermsAcceptanceCheckbox from "@/components/business/terminos/TermsAcceptanceCheckbox";
import { useTerminosActual } from "@/hooks/business/useTerminos";
import { TERMINOS_COPY } from "@/lib/business/terminos/terminosCopy";

export default function OnboardingPageClient() {
    const { completeOnboarding, token, user } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [showConfirmacionDni, setShowConfirmacionDni] = useState(false);
    const [pendingFormData, setPendingFormData] = useState<OnboardingData | null>(null);
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [termsError, setTermsError] = useState<string | null>(null);
    const terminosQuery = useTerminosActual(true);

    const {
        control,
        handleSubmit,
        formState: { errors, isValid },
        setValue,
        watch,
    } = useForm<OnboardingData>({
        resolver: zodResolver(onboardingSchema),
        mode: "onChange",
        defaultValues: {
            nombre: "",
            apellido: "",
            username: "",
            dni: "",
            dniConfirmacion: "",
            celular: "",
            fechaNacimiento: "",
        },
    });

    const {
        authLoading,
        hasLoadedFromStorage,
        locationsLoading,
        handleLogout,
    } = useOnboardingHooks({ setValue, watch });

    const submitCrearUsuario = async (formData: OnboardingData) => {
        if (!token || !user) {
            toast.error("Error de sesión. Inicia sesión nuevamente");
            await handleLogout();
            return;
        }

        if (!acceptedTerms) {
            setTermsError(TERMINOS_COPY.mustAccept);
            return;
        }
        const tycVersion = terminosQuery.data?.data.version;
        if (!tycVersion) {
            setTermsError(TERMINOS_COPY.termsUnavailable);
            return;
        }
        setTermsError(null);

        setIsLoading(true);
        const toastId = toast.loading("Completando tu perfil...");

        try {
            const fechaNacimiento = new Date(formData.fechaNacimiento).toISOString().split("T")[0];

            const dataToSave = {
                usuario: {
                    usu_username: formData.username,
                    usu_dni: formData.dni,
                    tyc_version: tycVersion,
                },
                cliente: {
                    cli_nom: formData.nombre,
                    cli_ape: formData.apellido,
                    cli_fecha_nac: fechaNacimiento,
                },
            };

            const res = await createUser(dataToSave, token);

            if (!res.ok) {
                const errorMessage =
                    res.data?.detail ||
                    res.data?.error ||
                    res.data?.message ||
                    "Error desconocido al crear el usuario";

                toast.error(errorMessage, { id: toastId, duration: 5000 });

                if (errorMessage.toLowerCase().includes("dni")) {
                    setValue("dni", "", { shouldValidate: false });
                    setValue("dniConfirmacion", "", { shouldValidate: false });
                }
                if (
                    errorMessage.toLowerCase().includes("username") ||
                    errorMessage.toLowerCase().includes("usuario")
                ) {
                    setValue("username", "", { shouldValidate: false });
                }
                return;
            }

            try {
                await completeOnboarding();
                toast.success("¡Perfil completado exitosamente! Bienvenido a Loopin", {
                    id: toastId,
                    duration: 2000,
                });
            } catch (onboardingError: unknown) {
                const onboardingErrorMessage =
                    onboardingError instanceof Error
                        ? onboardingError.message
                        : "Error al finalizar el proceso";
                toast.error(onboardingErrorMessage, { id: toastId, duration: 5000 });
            }
        } catch (error: unknown) {
            const generalErrorMessage =
                error instanceof Error ? error.message : "Error inesperado al completar el perfil";
            toast.error(generalErrorMessage, { id: toastId, duration: 5000 });
        } finally {
            setIsLoading(false);
        }
    };

    const onSubmit = (formData: OnboardingData) => {
        if (!acceptedTerms) {
            setTermsError(TERMINOS_COPY.mustAccept);
            return;
        }
        if (!terminosQuery.data?.data.version) {
            setTermsError(TERMINOS_COPY.termsUnavailable);
            return;
        }
        setTermsError(null);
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

    if (!hasLoadedFromStorage || authLoading) {
        return <PageLoading />;
    }

    if (locationsLoading) {
        return (
            <AuthLayout
                mobileTitle="¡Último paso!"
                mobileSubtitle="Completá tu perfil para empezar a acumular puntos"
                desktopTitle="¡Último paso!"
                desktopSubtitle="Completá tu perfil para empezar a acumular puntos"
            >
                <div className="flex items-center justify-center py-12">
                    <SpinnerLoader color="text-[var(--violet)]" size="h-8 w-8" />
                </div>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout
            mobileTitle="¡Último paso!"
            mobileSubtitle="Completá tu perfil para empezar a acumular puntos"
            desktopTitle="¡Último paso!"
            desktopSubtitle="Completá tu perfil para empezar a acumular puntos"
        >
            {showConfirmacionDni && pendingFormData && (
                <DniConfirmModal
                    dni={pendingFormData.dni}
                    onRevisar={onRevisarDni}
                    onConfirmar={onConfirmarDni}
                />
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 w-full">
                <NombreApellidoFields control={control} errors={errors} />

                <Controller
                    control={control}
                    name="username"
                    render={({ field }) => (
                        <FormInput
                            {...field}
                            type="text"
                            placeholder="Tu nombre de usuario"
                            icon={<User size={18} />}
                            label="Username"
                            error={errors.username?.message}
                        />
                    )}
                />

                <DniFields control={control} errors={errors} />

                <Controller
                    control={control}
                    name="fechaNacimiento"
                    render={({ field }) => (
                        <FormInput
                            {...field}
                            type="date"
                            icon={<Calendar size={18} />}
                            label="Fecha de nacimiento"
                            error={errors.fechaNacimiento?.message}
                        />
                    )}
                />

                <TermsAcceptanceCheckbox
                    checked={acceptedTerms}
                    onChange={(value) => {
                        setAcceptedTerms(value);
                        if (value) setTermsError(null);
                    }}
                    termsUrl={terminosQuery.data?.data.url_documento ?? null}
                    termsVersion={terminosQuery.data?.data.version}
                    error={
                        termsError ??
                        (terminosQuery.isError ? TERMINOS_COPY.termsUnavailable : null)
                    }
                    disabled={isLoading}
                />

                <FormActions
                    isLoading={isLoading}
                    isValid={
                        isValid && acceptedTerms && Boolean(terminosQuery.data?.data.version)
                    }
                    onLogout={handleLogout}
                />
            </form>
        </AuthLayout>
    );
}

function PageLoading({ message = "Cargando..." }: { message?: string }) {
    return (
        <div className="h-screen bg-gradient-to-br from-[var(--violet-50)] to-white flex items-center justify-center p-6">
            <div className="text-center">
                <SpinnerLoader color="text-[var(--violet)]" size="h-8 w-8" />
                <p className="mt-4 text-[var(--violet)] font-semibold">{message}</p>
            </div>
        </div>
    );
}

function DniConfirmModal({
    dni,
    onRevisar,
    onConfirmar,
}: {
    dni: string;
    onRevisar: () => void;
    onConfirmar: () => void;
}) {
    return (
        <div
            className="fixed inset-0 z-[10001] flex items-center justify-center p-4"
        >
            <button
                type="button"
                aria-label="Cerrar"
                className="absolute inset-0 w-full h-full border-0 p-0 bg-black/40 cursor-default"
                onClick={onRevisar}
            />
            <div
                className="relative z-10 bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-gray-100"
            >
                <button
                    type="button"
                    onClick={onRevisar}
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
                        <h3 className="text-lg font-semibold text-gray-900">¿El DNI es correcto?</h3>
                        <p className="text-sm text-gray-600 mt-1">
                            Revisá bien el DNI antes de continuar. No podrás modificarlo después de crear tu perfil.
                        </p>
                    </div>
                    <div className="w-full bg-gray-50 rounded-xl px-4 py-3">
                        <p className="text-xs text-gray-500 mb-0.5">DNI a registrar</p>
                        <p className="text-xl font-mono font-semibold text-[var(--violet)]">{dni}</p>
                    </div>
                    <div className="flex gap-3 w-full mt-2">
                        <Button type="button" variant="secondary" fullWidth size="sm" rounded="lg" onClick={onRevisar} className="h-11">
                            Revisar
                        </Button>
                        <Button type="button" variant="primary" fullWidth size="sm" rounded="lg" onClick={onConfirmar} className="h-11">
                            Confirmar y continuar
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function NombreApellidoFields({
    control,
    errors,
}: {
    control: Control<OnboardingData>;
    errors: FieldErrors<OnboardingData>;
}) {
    return (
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
    );
}

function DniFields({
    control,
    errors,
}: {
    control: Control<OnboardingData>;
    errors: FieldErrors<OnboardingData>;
}) {
    return (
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
    );
}

function FormActions({
    isLoading,
    isValid,
    onLogout,
}: {
    isLoading: boolean;
    isValid: boolean;
    onLogout: () => void;
}) {
    return (
        <div className="flex flex-col md:flex-row gap-2 mt-2">
            <Button
                type="button"
                onClick={onLogout}
                variant="secondary"
                fullWidth
                size="sm"
                rounded="lg"
                disabled={isLoading}
                className="h-12"
            >
                <span className="text-sm">Salir</span>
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
                        <SpinnerLoader size="h-4 w-4" />
                        <span className="text-sm">Completando...</span>
                    </div>
                ) : (
                    <span className="text-sm">Completar perfil</span>
                )}
            </Button>
        </div>
    );
}
