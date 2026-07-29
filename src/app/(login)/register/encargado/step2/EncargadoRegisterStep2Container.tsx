"use client";

import { useState } from 'react';
import { Hash, User, UserCircle, Phone, RefreshCw } from 'lucide-react';
import { Controller } from 'react-hook-form';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { AuthFooter } from '@/components/auth/AuthFooter';
import Button from '@/components/ui/buttons/Button';
import { authPrimary } from '@/components/ui/buttons/buttonPresets';
import FormInput from '@/components/ui/inputs/FormInput';
import { DniConfirmModal } from '@/components/auth/DniConfirmModal';
import SpinnerLoader from '@/components/ui/SpinerLoader';
import TermsAcceptanceCheckbox from '@/components/business/terminos/TermsAcceptanceCheckbox';
import type { EncargadoManagerFormValues } from '@/types/domain/encargado-register';
import { useEncargadoManagerForm } from '@/hooks/register/encargado/useEncargadoManagerForm';
import { useEncargadoManagerUsername } from '@/hooks/register/encargado/useEncargadoManagerUsername';
import { useEncargadoManagerSubmit } from '@/hooks/register/encargado/useEncargadoRegisterSubmit';
import { useEncargadoRegisterNavigation } from '@/hooks/register/encargado/useEncargadoRegisterNavigation';
import { getEncargadoStepAccess } from '@/lib/register/encargado/encargadoStepAccess';
import { useEncargadoRegisterResume } from '@/hooks/register/encargado/useEncargadoRegisterResume';
import { useAuth } from '@/hooks/useAuth';
import { useTerminosActual } from '@/hooks/business/useTerminos';
import { TERMINOS_COPY } from '@/lib/business/terminos/terminosCopy';

export function EncargadoRegisterStep2Container() {
    const { goToLogin, goToStep3 } = useEncargadoRegisterNavigation();
    const {
        token,
        emailNotVerified,
        isLoading: authLoading,
        hasLoadedFromStorage,
    } = useAuth();
    const access = getEncargadoStepAccess({
        hasLoadedFromStorage,
        authLoading,
        token,
        emailNotVerified,
    });
    const form = useEncargadoManagerForm();
    const {
        isGeneratingUsername,
        regenerateUsername,
        canRegenerateUsername,
    } = useEncargadoManagerUsername(form.watch, form.setValue);
    const { submit, isLoading } = useEncargadoManagerSubmit();
    const terminosQuery = useTerminosActual(access === 'ready');
    const [showDniConfirm, setShowDniConfirm] = useState(false);
    const [pendingData, setPendingData] = useState<EncargadoManagerFormValues | null>(null);

    const { isChecking: resumeChecking } = useEncargadoRegisterResume({
        enabled: access === 'ready',
        token,
    });

    if (access === 'loading' || resumeChecking) {
        return (
            <div className="h-screen flex items-center justify-center">
                <SpinnerLoader color="text-[var(--violet)]" size="h-8 w-8" />
            </div>
        );
    }

    if (access === 'login') {
        return (
            <AuthLayout
                mobileTitle="Iniciá sesión"
                mobileSubtitle="Verificá tu email e iniciá sesión para continuar"
                desktopTitle="Iniciá sesión"
                desktopSubtitle="Verificá tu email e iniciá sesión para continuar"
            >
                <p className="text-sm text-gray-600 text-center mb-4">
                    Después de verificar tu email, iniciá sesión para completar el registro de tu negocio.
                </p>
                <Button {...authPrimary} onClick={() => goToLogin({ registerFlow: true })}>
                    Ir al login
                </Button>
            </AuthLayout>
        );
    }

    const onSubmit = form.handleSubmit(async (data) => {
        setPendingData(data);
        setShowDniConfirm(true);
    });

    const confirmSubmit = async () => {
        if (!pendingData) return;
        setShowDniConfirm(false);
        try {
            await submit(pendingData, goToStep3, {
                tycVersion: terminosQuery.data?.data.version,
            });
        } catch {
            // toast handled in submit
        } finally {
            setPendingData(null);
        }
    };

    return (
        <AuthLayout
            mobileTitle="Datos del encargado"
            mobileSubtitle="Paso 2 de 3 — registrá tu perfil de negocio"
            desktopTitle="Datos del encargado"
            desktopSubtitle="Paso 2 de 3 — registrá tu perfil de negocio"
        >
            <DniConfirmModal
                open={showDniConfirm}
                dni={pendingData?.usu_dni ?? ''}
                onConfirm={confirmSubmit}
                onCancel={() => {
                    setShowDniConfirm(false);
                    setPendingData(null);
                }}
            />

            <form onSubmit={onSubmit} className="flex flex-col gap-4 w-full">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Controller
                        control={form.control}
                        name="es_nom"
                        render={({ field }) => (
                            <FormInput
                                {...field}
                                type="text"
                                placeholder="Nombre"
                                icon={<User size={18} />}
                                label="Tu nombre"
                                error={form.errors.es_nom?.message}
                            />
                        )}
                    />
                    <Controller
                        control={form.control}
                        name="es_ape"
                        render={({ field }) => (
                            <FormInput
                                {...field}
                                type="text"
                                placeholder="Apellido"
                                icon={<User size={18} />}
                                label="Tu apellido"
                                error={form.errors.es_ape?.message}
                            />
                        )}
                    />
                </div>

                <Controller
                    control={form.control}
                    name="usu_username"
                    render={({ field }) => (
                        <FormInput
                            {...field}
                            type="text"
                            placeholder="nombre_usuario"
                            icon={<UserCircle size={18} />}
                            label="Nombre de usuario"
                            error={form.errors.usu_username?.message}
                            disabled={isGeneratingUsername}
                            helpText="Se genera automáticamente; podés editarlo o generar otro."
                            suffix={
                                isGeneratingUsername ? (
                                    <div className="[&_svg]:mx-0">
                                        <SpinnerLoader
                                            size="h-4 w-4"
                                            color="text-[var(--violet)]"
                                        />
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={regenerateUsername}
                                        disabled={!canRegenerateUsername}
                                        className="flex items-center justify-center text-[var(--violet-200)] transition-all hover:text-[var(--violet)] hover:scale-110 active:scale-90 disabled:cursor-not-allowed disabled:opacity-40"
                                        title="Generar otro nombre de usuario"
                                        aria-label="Generar otro nombre de usuario"
                                    >
                                        <RefreshCw size={16} />
                                    </button>
                                )
                            }
                        />
                    )}
                />

                <Controller
                    control={form.control}
                    name="usu_dni"
                    render={({ field }) => (
                        <FormInput
                            {...field}
                            type="text"
                            placeholder="20300111222"
                            icon={<Hash size={18} />}
                            label="DNI / CUIT"
                            error={form.errors.usu_dni?.message}
                        />
                    )}
                />

                <Controller
                    control={form.control}
                    name="usu_cel"
                    render={({ field }) => (
                        <FormInput
                            {...field}
                            type="tel"
                            placeholder="1122334455"
                            icon={<Phone size={18} />}
                            label="Celular (opcional)"
                            error={form.errors.usu_cel?.message}
                        />
                    )}
                />

                <Controller
                    control={form.control}
                    name="acceptedTerms"
                    render={({ field }) => (
                        <TermsAcceptanceCheckbox
                            checked={Boolean(field.value)}
                            onChange={field.onChange}
                            termsUrl={terminosQuery.data?.data.url_documento ?? null}
                            termsVersion={terminosQuery.data?.data.version}
                            disabled={terminosQuery.isLoading || terminosQuery.isError}
                            error={
                                form.errors.acceptedTerms?.message ??
                                (terminosQuery.isError ? TERMINOS_COPY.termsUnavailable : null)
                            }
                        />
                    )}
                />

                <Button
                    {...authPrimary}
                    type="submit"
                    disabled={
                        !form.isValid ||
                        isGeneratingUsername ||
                        !terminosQuery.data?.data.version
                    }
                    loading={isLoading}
                    loadingLabel="Registrando..."
                >
                    Continuar
                </Button>
            </form>

            <AuthFooter
                showToggle
                toggleText="¿Ya tenés cuenta?"
                toggleLinkText="Iniciá sesión"
                onToggleClick={() => goToLogin({ registerFlow: true })}
                showBackToHome={false}
            />
        </AuthLayout>
    );
}
