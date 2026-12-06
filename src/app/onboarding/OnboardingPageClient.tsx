"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import toast from "react-hot-toast";
import { createUser } from "@/api/usuariosFetch";
import { useAuth } from "@/hooks/useAuth";
import { useLoginEnteringFeedback } from "@/hooks/useLoginEnteringFeedback";
import {
    useOnboardingHooks,
    onboardingSchema,
    type OnboardingData,
} from "@/hooks/useOnboardingHooks";
import SpinnerLoader from "@/components/ui/SpinerLoader";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AUTH_BRAND_COPY } from "@/components/auth/authBrandCopy";
import { DniConfirmModal } from "@/components/auth/DniConfirmModal";
import TermsAcceptanceCheckbox from "@/components/business/terminos/TermsAcceptanceCheckbox";
import { useTerminosActual } from "@/hooks/business/useTerminos";
import { TERMINOS_COPY } from "@/lib/business/terminos/terminosCopy";
import {
    DniFields,
    FechaNacimientoField,
    NombreApellidoFields,
    OnboardingFormActions,
    RegistroNegocioAviso,
} from "./OnboardingFormFields";
import { generateUsernameFromName } from "@/lib/auth/generateUsername";
import { useEncargadoRegisterNavigation } from "@/hooks/register/encargado/useEncargadoRegisterNavigation";
import {
    CLIENTE_REGISTRO_FALLBACK,
    classifyClienteRegistroFailure,
    type ClienteRegistroField,
} from "@/lib/register/clienteRegistroError";
import { getErrorMessage } from "@/types/api-error";

const ONBOARDING_FIELDS = ["nombre", "apellido", "dni", "celular", "fechaNacimiento"] as const;

function isOnboardingField(
    field: ClienteRegistroField
): field is (typeof ONBOARDING_FIELDS)[number] {
    return (ONBOARDING_FIELDS as readonly string[]).includes(field);
}

const ONBOARDING_SESSION_LOST_MESSAGE =
    "Tu sesión se cerró. Iniciá sesión de nuevo para terminar tu perfil.";

const ONBOARDING_TITLES = {
    mobileTitle: "¡Último paso!",
    mobileSubtitle: "Completá tu perfil para empezar a acumular puntos",
    desktopTitle: "¡Último paso!",
    desktopSubtitle: "Completá tu perfil para empezar a acumular puntos",
    brandEyebrow: AUTH_BRAND_COPY.onboarding.eyebrow,
    brandHeadline: [...AUTH_BRAND_COPY.onboarding.headline],
};

export default function OnboardingPageClient() {
    const { completeOnboarding, token, user } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [showConfirmacionDni, setShowConfirmacionDni] = useState(false);
    const [pendingFormData, setPendingFormData] = useState<OnboardingData | null>(null);
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [termsError, setTermsError] = useState<string | null>(null);
    const terminosQuery = useTerminosActual(true);
    // Perfil creado y navegando al home: el form sigue ocupado hasta llegar.
    const { isEntering, startEntering } = useLoginEnteringFeedback(
        "¡Perfil completado! Bienvenido a Loopin"
    );
    const isBusy = isLoading || isEntering;
    const { goToStep2: goToBusinessRegister } = useEncargadoRegisterNavigation();

    const {
        control,
        handleSubmit,
        formState: { errors, isValid },
        setValue,
        setError,
    } = useForm<OnboardingData>({
        resolver: zodResolver(onboardingSchema),
        mode: "onChange",
        defaultValues: {
            nombre: "",
            apellido: "",
            dni: "",
            celular: "",
            fechaNacimiento: "",
        },
    });

    const {
        authLoading,
        hasLoadedFromStorage,
        isRedirecting,
        locationsLoading,
        handleLogout,
    } = useOnboardingHooks({ setValue });

    const submitCrearUsuario = async (formData: OnboardingData) => {
        if (!token || !user) {
            toast.error(ONBOARDING_SESSION_LOST_MESSAGE);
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
        // Infinity: alta + sesión pueden pasar los 4 s del duration global. Las
        // salidas de error pasan su duration explícito y la de éxito pasa a
        // "Entrando…" hasta que llega el home.
        const toastId = toast.loading("Completando tu perfil...", { duration: Infinity });

        try {
            const fechaNacimiento = new Date(formData.fechaNacimiento)
                .toISOString()
                .split("T")[0];

            const res = await createUser(
                {
                    usuario: {
                        usu_username: generateUsernameFromName(
                            formData.nombre,
                            formData.apellido
                        ),
                        usu_dni: formData.dni,
                        tyc_version: tycVersion,
                    },
                    cliente: {
                        cli_nom: formData.nombre,
                        cli_ape: formData.apellido,
                        cli_fecha_nac: fechaNacimiento,
                    },
                },
                token,
            );

            if (!res.ok) {
                const failure = classifyClienteRegistroFailure(res.status, res.data);

                if (failure.kind === "session") {
                    toast.error(ONBOARDING_SESSION_LOST_MESSAGE, { id: toastId, duration: 6000 });
                    await handleLogout();
                    return;
                }
                // Si el alta ya estaba hecha, se sigue como si hubiera salido bien.
                if (failure.kind !== "already-registered") {
                    // Solo los campos que el onboarding muestra (no manda localidad ni celular).
                    const fields =
                        failure.kind === "field"
                            ? failure.fields.flatMap(({ field, message }) =>
                                  isOnboardingField(field) ? [{ field, message }] : []
                              )
                            : [];
                    if (fields.length > 0) {
                        // El formulario marca cada dato: no hace falta repetirlo en un toast.
                        toast.dismiss(toastId);
                        fields.forEach(({ field, message }, index) => {
                            setError(field, { type: "server", message }, { shouldFocus: index === 0 });
                        });
                        return;
                    }
                    toast.error(failure.message, { id: toastId, duration: 6000 });
                    if (failure.kind === "terms") {
                        setAcceptedTerms(false);
                        setTermsError(failure.message);
                        void terminosQuery.refetch();
                    }
                    return;
                }
            }

            try {
                await completeOnboarding();
                startEntering(toastId);
            } catch (onboardingError: unknown) {
                toast.error(
                    getErrorMessage(
                        onboardingError,
                        "Tu perfil se guardó, pero no pudimos iniciar tu sesión. Volvé a iniciar sesión."
                    ),
                    { id: toastId, duration: 6000 }
                );
            }
        } catch (error: unknown) {
            toast.error(getErrorMessage(error, CLIENTE_REGISTRO_FALLBACK), {
                id: toastId,
                duration: 6000,
            });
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
        const data = pendingFormData;
        setShowConfirmacionDni(false);
        if (data) {
            void submitCrearUsuario(data);
            setPendingFormData(null);
        }
    };

    const onRevisarDni = () => {
        setShowConfirmacionDni(false);
        setPendingFormData(null);
    };

    if (!hasLoadedFromStorage || authLoading || isRedirecting) {
        return (
            <div className="flex h-screen items-center justify-center bg-[var(--lp-color-canvas)] p-6">
                <div className="flex flex-col items-center gap-4">
                    <SpinnerLoader color="text-[var(--violet)]" size="h-8 w-8" />
                    <p className="font-semibold text-[var(--violet)]">Cargando...</p>
                </div>
            </div>
        );
    }

    if (locationsLoading) {
        return (
            <AuthLayout {...ONBOARDING_TITLES}>
                <div className="flex items-center justify-center py-12">
                    <SpinnerLoader color="text-[var(--violet)]" size="h-8 w-8" />
                </div>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout {...ONBOARDING_TITLES}>
            <DniConfirmModal
                open={showConfirmacionDni}
                dni={pendingFormData?.dni ?? ""}
                onConfirm={onConfirmarDni}
                onCancel={onRevisarDni}
                description="Revisá bien el DNI antes de continuar. No podrás modificarlo después de crear tu perfil."
            />

            <RegistroNegocioAviso onClick={goToBusinessRegister} disabled={isBusy} />

            <form onSubmit={handleSubmit(onSubmit)} className="flex w-full flex-col gap-4">
                <NombreApellidoFields control={control} errors={errors} />
                <DniFields control={control} errors={errors} />
                <FechaNacimientoField control={control} errors={errors} />

                <div className="pt-1">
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
                        disabled={isBusy}
                    />
                </div>

                <OnboardingFormActions
                    isLoading={isBusy}
                    isValid={
                        isValid && acceptedTerms && Boolean(terminosQuery.data?.data.version)
                    }
                    onLogout={handleLogout}
                />
            </form>
        </AuthLayout>
    );
}
