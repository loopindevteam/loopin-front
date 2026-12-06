"use client";

import React, { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Input from '../ui/inputs/Input';
import { Scan, Ticket, RefreshCw } from 'lucide-react';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { useResetOnOpenSession } from '@/hooks/useResetOnOpenSession';
import SpinnerLoader from '../ui/SpinerLoader';
import { generateRandomTicket } from '@/utils/ticketGenerator';
import { logger } from '@/utils/logger';
import {
    FlowModalBody,
    FlowModalFooter,
    FlowModalHeader,
    FlowModalShell,
} from '@/components/modals/FlowModalShell';
import { panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';
import { useClienteCompraSearch } from '@/hooks/ventas/useClienteCompraSearch';
import { ClienteCompraSearchField } from '@/components/features/sales/ClienteCompraSearchField';
import { useEncargadoCapabilities } from '@/hooks/auth/useEncargadoCapabilities';
import type { CanjeValidationFailure } from '@/lib/business/canje/resolveCanjeValidationError';

const codigoSchema = z.object({
    codigo: z
        .string()
        .min(1, 'El código es requerido')
        .max(50, 'El código no puede exceder 50 caracteres'),
    nroTicket: z
        .string()
        .min(1, 'El número de ticket es requerido')
        .max(50, 'El número de ticket no puede exceder 50 caracteres'),
});

type FormData = z.infer<typeof codigoSchema>;

interface CanjeModalPaso1Props {
    isOpen: boolean;
    onClose: () => void;
    /** Si el motivo es de un campo, lo devuelve para marcarlo en el formulario. */
    onSubmit: (
        data: { codigo: string; dni: string; nroTicket: string }
    ) => Promise<CanjeValidationFailure | void>;
    isLoading?: boolean;
    error?: string | null;
}

export const CanjeModalPaso1: React.FC<CanjeModalPaso1Props> = ({
    isOpen,
    onClose,
    onSubmit,
    isLoading = false,
    error = null,
}) => {
    const { isMounted, isClosing, handleClose } = useAnimatedModal(isOpen, onClose);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const { canManageBusiness } = useEncargadoCapabilities();
    const clienteSearch = useClienteCompraSearch();
    const {
        canContinue,
        dniForAlta,
        reset: resetClienteSearch,
        selected,
    } = clienteSearch;

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
        setValue,
        setError,
        clearErrors,
    } = useForm<FormData>({
        resolver: zodResolver(codigoSchema),
        defaultValues: { codigo: '', nroTicket: '' },
    });

    const resetForm = useCallback(() => {
        reset();
        resetClienteSearch();
        setSubmitError(null);
    }, [reset, resetClienteSearch]);

    useResetOnOpenSession(isOpen, resetForm);

    const handleFormSubmit = async (data: FormData) => {
        if (!selected || !canContinue) {
            setSubmitError('Seleccioná un cliente válido para continuar.');
            return;
        }
        if (!dniForAlta) {
            setSubmitError('Buscá al cliente por DNI para validar el canje.');
            return;
        }

        try {
            setSubmitError(null);
            const failure = await onSubmit({
                codigo: data.codigo,
                dni: dniForAlta,
                nroTicket: data.nroTicket,
            });
            if (failure?.field) {
                setError(
                    failure.field,
                    { type: 'server', message: failure.message },
                    { shouldFocus: true }
                );
            }
        } catch (err: unknown) {
            let errorMessage = 'Error al validar el código';
            if (err && typeof err === 'object') {
                if (
                    'response' in err &&
                    err.response &&
                    typeof err.response === 'object' &&
                    'data' in err.response
                ) {
                    const responseData = (err.response as { data?: { detail?: string } }).data;
                    if (responseData?.detail) errorMessage = responseData.detail;
                } else if ('detail' in err && typeof err.detail === 'string') {
                    errorMessage = err.detail;
                } else if ('message' in err && typeof err.message === 'string') {
                    errorMessage = err.message;
                }
            }
            setSubmitError(errorMessage);
            logger.error('Error al validar código', err, { category: 'api' });
        }
    };

    const handleCloseModal = () => {
        setSubmitError(null);
        handleClose();
    };

    const handleGenerateTicket = () => {
        setValue('nroTicket', generateRandomTicket());
        clearErrors('nroTicket');
    };

    if (!isOpen && !isMounted) return null;

    const displayError = error || submitError;
    const busy = isSubmitting || isLoading;

    return (
        <FlowModalShell
            isMounted={isMounted}
            isClosing={isClosing}
            onClose={handleCloseModal}
            label="Verificar datos de canje"
            closeOnEscape={!busy}
            zClass="z-[9998]"
        >
            <FlowModalHeader
                step="PASO 1"
                title="Verificar datos de canje"
                subtitle="Buscá al cliente, ingresá código y ticket"
                icon={<Scan className="size-4" strokeWidth={2} aria-hidden />}
                accent="brand"
                onClose={handleCloseModal}
                closeDisabled={busy}
            />

            <FlowModalBody className="space-y-4">
                {displayError ? (
                    <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-danger-border)] bg-[var(--lp-color-danger-surface)] p-3 text-sm text-[var(--lp-color-danger)]">
                        <p className="font-medium">Error de validación</p>
                        <p className="mt-1">{displayError}</p>
                    </div>
                ) : null}

                <ClienteCompraSearchField
                    search={clienteSearch}
                    disabled={busy}
                    canReactivate={canManageBusiness}
                    allowedModes={['dni']}
                />

                <Input
                    label="Código de canje *"
                    variant="desktop"
                    compact
                    {...register('codigo')}
                    error={errors.codigo?.message}
                    placeholder="ABCD1234"
                    icon={<Scan size={16} />}
                />

                <div>
                    <label className="mb-1 block text-sm font-medium text-[var(--lp-color-text)]">
                        Número de ticket *
                    </label>
                    <div className="flex items-stretch gap-2">
                        <div className="min-w-0 flex-1">
                            <Input
                                variant="desktop"
                                compact
                                {...register('nroTicket')}
                                error={errors.nroTicket?.message}
                                placeholder="T-123456"
                                icon={<Ticket size={16} />}
                            />
                        </div>
                        <button
                            type="button"
                            onClick={handleGenerateTicket}
                            title="Generar ticket aleatorio"
                            aria-label="Generar ticket aleatorio"
                            className={cn(panelToolbarBtnClass('quiet'), 'h-9 gap-1.5 px-3')}
                        >
                            <RefreshCw size={16} aria-hidden />
                            <span className="hidden sm:inline">Generar</span>
                        </button>
                    </div>
                </div>
            </FlowModalBody>

            <FlowModalFooter>
                <button
                    type="button"
                    onClick={handleCloseModal}
                    disabled={busy}
                    className={panelToolbarBtnClass('quiet')}
                >
                    Cancelar
                </button>
                <button
                    type="button"
                    onClick={handleSubmit(handleFormSubmit)}
                    disabled={busy || !canContinue || !dniForAlta}
                    className={cn(panelToolbarBtnClass('primary'), 'gap-1.5')}
                >
                    {busy ? (
                        <>
                            <SpinnerLoader size="h-4 w-4" color="text-white" />
                            Validando...
                        </>
                    ) : (
                        <>
                            <Scan className="size-4" aria-hidden />
                            Validar código
                        </>
                    )}
                </button>
            </FlowModalFooter>
        </FlowModalShell>
    );
};
