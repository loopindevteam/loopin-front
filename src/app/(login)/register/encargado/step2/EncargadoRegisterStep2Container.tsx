"use client";

import { useState } from 'react';
import { IdCard, User, Phone } from 'lucide-react';
import { Controller } from 'react-hook-form';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { AUTH_BRAND_COPY } from '@/components/auth/authBrandCopy';
import { AuthFooter } from '@/components/auth/AuthFooter';
import Button from '@/components/ui/buttons/Button';
import { authPrimary } from '@/components/ui/buttons/buttonPresets';
import FormInput from '@/components/ui/inputs/FormInput';
import { DniConfirmModal } from '@/components/auth/DniConfirmModal';
import SpinnerLoader from '@/components/ui/SpinerLoader';
import TermsAcceptanceCheckbox from '@/components/business/terminos/TermsAcceptanceCheckbox';
import type { EncargadoManagerFormValues } from '@/types/domain/encargado-register';
import { useEncargadoManagerForm } from '@/hooks/register/encargado/useEncargadoManagerForm';
import { useEncargadoManagerSubmit } from '@/hooks/register/encargado/useEncargadoRegisterSubmit';
import { useEncargadoRegisterNavigation } from '@/hooks/register/encargado/useEncargadoRegisterNavigation';
import { getEncargadoStepAccess } from '@/lib/register/encargado/encargadoStepAccess';
import { applyServerErrors } from '@/lib/forms/applyServerErrors';
import { useEncargadoRegisterResume } from '@/hooks/register/encargado/useEncargadoRegisterResume';
import { useAuth } from '@/hooks/useAuth';
import { useTerminosActual } from '@/hooks/business/useTerminos';
import { TERMINOS_COPY } from '@/lib/business/terminos/terminosCopy';
import {
    DOCUMENT_TYPE_LABEL,
    onlyDigits,
    type DocumentType,
} from '@/lib/validation/documento';

const DOCUMENT_TYPES: DocumentType[] = ['cuil', 'cuit'];
const DOCUMENT_PLACEHOLDER: Record<DocumentType, string> = {
    cuil: '20123456786',
    cuit: '30123456781',
};

export function EncargadoRegisterStep2Container() {
    const { goToLogin, goToStep3, goToClienteOnboarding } = useEncargadoRegisterNavigation();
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
    const { submit, isLoading } = useEncargadoManagerSubmit();
    const terminosQuery = useTerminosActual(access === 'ready');
    const [showDniConfirm, setShowDniConfirm] = useState(false);
    const docType: DocumentType = form.watch('usu_doc_tipo') ?? 'cuil';
    const docLabel = DOCUMENT_TYPE_LABEL[docType];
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
                brandEyebrow={AUTH_BRAND_COPY.encargadoNeedLogin.eyebrow}
                brandHeadline={[...AUTH_BRAND_COPY.encargadoNeedLogin.headline]}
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
                applyFieldErrors: (error) =>
                    applyServerErrors(error, form.setError, {
                        usu_dni: 'usu_dni',
                        usu_cel: 'usu_cel',
                    }),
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
            brandEyebrow={AUTH_BRAND_COPY.encargadoStep2.eyebrow}
            brandHeadline={[...AUTH_BRAND_COPY.encargadoStep2.headline]}
        >
            <DniConfirmModal
                open={showDniConfirm}
                dni={pendingData?.usu_dni ?? ''}
                documentLabel={DOCUMENT_TYPE_LABEL[pendingData?.usu_doc_tipo ?? 'cuil']}
                title={`¿El ${DOCUMENT_TYPE_LABEL[pendingData?.usu_doc_tipo ?? 'cuil']} es correcto?`}
                description={`Revisá bien el ${DOCUMENT_TYPE_LABEL[pendingData?.usu_doc_tipo ?? 'cuil']} antes de continuar. No podrás modificarlo después.`}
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

                <div className="flex flex-col gap-2">
                    <div
                        role="radiogroup"
                        aria-label="Tipo de documento"
                        className="grid grid-cols-2 gap-1 rounded-md border border-[var(--violet-200)] p-1"
                    >
                        {DOCUMENT_TYPES.map((type) => {
                            const selected = docType === type;
                            return (
                                <button
                                    key={type}
                                    type="button"
                                    role="radio"
                                    aria-checked={selected}
                                    onClick={() => {
                                        if (selected) return;
                                        form.setValue('usu_doc_tipo', type);
                                        form.setValue('usu_dni', '', { shouldValidate: true });
                                    }}
                                    className={`h-9 rounded text-sm font-medium transition-colors ${
                                        selected
                                            ? 'bg-[var(--violet)] text-white'
                                            : 'text-[var(--violet)] hover:bg-[var(--violet-200)]'
                                    }`}
                                >
                                    {DOCUMENT_TYPE_LABEL[type]}
                                </button>
                            );
                        })}
                    </div>
                    <Controller
                        control={form.control}
                        name="usu_dni"
                        render={({ field }) => (
                            <FormInput
                                {...field}
                                onChange={(event) =>
                                    field.onChange(
                                        onlyDigits(event.target.value).slice(0, 11)
                                    )
                                }
                                type="text"
                                inputMode="numeric"
                                autoComplete="off"
                                placeholder={DOCUMENT_PLACEHOLDER[docType]}
                                icon={<IdCard size={18} />}
                                label={docLabel}
                                helpText="Solo números, sin guiones (11 dígitos)"
                                error={form.errors.usu_dni?.message}
                            />
                        )}
                    />
                </div>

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
                        !terminosQuery.data?.data.version
                    }
                    loading={isLoading}
                    loadingLabel="Registrando..."
                >
                    Continuar
                </Button>

                {/* Espejo del aviso del onboarding de cliente: sale del registro de
                    negocio antes de crear el usuario encargado. */}
                <p className="text-center text-sm text-[var(--lp-color-text-secondary)]">
                    ¿No querés registrar un comercio?{" "}
                    <button
                        type="button"
                        onClick={goToClienteOnboarding}
                        disabled={isLoading}
                        className="font-semibold text-[var(--violet)] underline-offset-2 hover:underline disabled:opacity-50"
                    >
                        Volver
                    </button>
                </p>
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
