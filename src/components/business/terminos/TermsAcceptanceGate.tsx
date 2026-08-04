'use client';

import React, { useState } from 'react';
import { FileText } from 'lucide-react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import Button from '@/components/ui/buttons/Button';
import TermsAcceptanceCheckbox from '@/components/business/terminos/TermsAcceptanceCheckbox';
import LegalDocumentsModal from '@/components/business/terminos/LegalDocumentsModal';
import { useModalA11y } from '@/hooks/useModalA11y';
import { useAuth } from '@/hooks/useAuth';
import {
    useAceptarTerminos,
    useTerminosEstado,
} from '@/hooks/business/useTerminos';
import { TERMINOS_COPY } from '@/lib/business/terminos/terminosCopy';
import { resolveTycMutationMessage } from '@/lib/business/terminos/resolveTycMutationError';
import { ApiDomainError } from '@/types/api/domain-error';

/**
 * Gate bloqueante para usuarios autenticados sin aceptación vigente.
 * No se cierra con backdrop; solo aceptar o cerrar sesión.
 */
export default function TermsAcceptanceGate() {
    const router = useRouter();
    const { isAuthenticated, logout } = useAuth();
    const estadoQuery = useTerminosEstado(isAuthenticated);
    const aceptarMutation = useAceptarTerminos();
    const [accepted, setAccepted] = useState(false);
    const [docsOpen, setDocsOpen] = useState(false);
    const [checkboxError, setCheckboxError] = useState<string | null>(null);

    const data = estadoQuery.data?.data;
    const requiresAcceptance = Boolean(data?.requiere_aceptacion);
    const gateOpen = Boolean(
        isAuthenticated && !estadoQuery.isLoading && requiresAcceptance && data
    );

    // Gate bloqueante: no se cierra con Escape (closeOnEscape: false), solo
    // se usa el hook para el focus trap y el foco inicial del diálogo.
    const { containerRef } = useModalA11y({
        isOpen: gateOpen,
        onClose: () => {},
        closeOnEscape: false,
    });

    if (!isAuthenticated || estadoQuery.isLoading || !requiresAcceptance || !data) {
        return null;
    }

    const handleAccept = async () => {
        if (!accepted) {
            setCheckboxError(TERMINOS_COPY.mustAccept);
            return;
        }
        setCheckboxError(null);
        const toastId = toast.loading(TERMINOS_COPY.accepting);
        try {
            await aceptarMutation.mutateAsync({ tyc_version: data.version_actual });
            toast.success(TERMINOS_COPY.acceptSuccess, { id: toastId });
            setAccepted(false);
            // Re-ejecuta layouts RSC (compliance POST) ahora que TyC está vigente.
            router.refresh();
        } catch (error) {
            if (
                error instanceof ApiDomainError &&
                error.code === 'TYC_VERSION_OUTDATED'
            ) {
                await estadoQuery.refetch();
                setAccepted(false);
            }
            toast.error(
                resolveTycMutationMessage(error) ??
                    (error instanceof Error ? error.message : TERMINOS_COPY.acceptanceRequired),
                { id: toastId }
            );
        }
    };

    return (
        <>
            <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4">
                <div
                    ref={containerRef}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="tyc-gate-title"
                    tabIndex={-1}
                    className="relative w-full max-w-md rounded-2xl bg-[var(--white)] p-5 shadow-xl sm:p-6"
                >
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--violet)]">
                        <FileText className="h-6 w-6 text-white" aria-hidden />
                    </div>
                    <h2
                        id="tyc-gate-title"
                        className="mb-2 text-lg font-bold text-[var(--black)]"
                    >
                        {TERMINOS_COPY.gateTitle}
                    </h2>
                    <p className="mb-4 text-sm text-[var(--gray-400)]">
                        {TERMINOS_COPY.gateSubtitle}
                    </p>

                    <button
                        type="button"
                        onClick={() => setDocsOpen(true)}
                        className="mb-4 text-sm font-medium text-[var(--violet)] hover:underline"
                    >
                        {TERMINOS_COPY.openDocument} (v{data.version_actual})
                    </button>

                    <TermsAcceptanceCheckbox
                        checked={accepted}
                        onChange={(value) => {
                            setAccepted(value);
                            if (value) setCheckboxError(null);
                        }}
                        termsUrl={data.url_documento}
                        termsVersion={data.version_actual}
                        error={checkboxError}
                        disabled={aceptarMutation.isPending}
                    />

                    <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
                        <Button
                            variant="secondary"
                            onClick={() => void logout()}
                            disabled={aceptarMutation.isPending}
                            fullWidth
                            className="sm:w-auto"
                        >
                            {TERMINOS_COPY.logoutCta}
                        </Button>
                        <Button
                            variant="primary"
                            onClick={() => void handleAccept()}
                            disabled={aceptarMutation.isPending}
                            fullWidth
                            className="sm:w-auto"
                        >
                            {TERMINOS_COPY.acceptCta}
                        </Button>
                    </div>
                </div>
            </div>

            <LegalDocumentsModal
                isOpen={docsOpen}
                onClose={() => setDocsOpen(false)}
                termsUrl={data.url_documento}
                termsVersion={data.version_actual}
            />
        </>
    );
}
