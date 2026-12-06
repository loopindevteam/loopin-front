"use client";

import React, { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Input from '../ui/inputs/Input';
import {
    CompraFormData,
    CompraAltaResponse,
    ClienteCompraSearchResult,
} from '@/types/venta';
import { Receipt, DollarSign, RefreshCw } from 'lucide-react';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { useResetOnOpenSession } from '@/hooks/useResetOnOpenSession';
import SpinnerLoader from '../ui/SpinerLoader';
import { ConfirmacionVentaModal } from './ConfirmacionVentaModal';
import { generateRandomTicket } from '@/utils/ticketGenerator';
import { useSucEncargadoStore } from '@/stores/useSucEncargado';
import { calcularPuntosOtorgados, cn } from '@/utils/utils';
import { useClienteCompraSearch } from '@/hooks/ventas/useClienteCompraSearch';
import { ClienteCompraSearchField } from '@/components/features/sales/ClienteCompraSearchField';
import { useEncargadoCapabilities } from '@/hooks/auth/useEncargadoCapabilities';
import { resolveVentaError } from '@/lib/business/ventas/resolveVentaError';
import {
    FlowModalBody,
    FlowModalFooter,
    FlowModalHeader,
    FlowModalShell,
} from '@/components/modals/FlowModalShell';
import { panelToolbarBtnClass } from '@/lib/ui/panelChrome';

const compraSchema = z.object({
    com_nro_ticket: z
        .string()
        .min(1, 'El número de ticket es requerido')
        .max(50, 'El número de ticket no puede exceder 50 caracteres'),

    com_monto: z
        .number()
        .min(0.01, 'El monto debe ser mayor a 0')
        .max(999999, 'El monto no puede exceder $999,999'),
});

type FormData = z.infer<typeof compraSchema>;

interface VentaDataToConfirm extends FormData {
    puntos_asignar: number;
    relacion_puntos: number;
    cliente: ClienteCompraSearchResult;
    /** Presente solo si la búsqueda fue por DNI. */
    usu_cli_dni?: string;
}

interface VentaFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: CompraFormData) => Promise<CompraAltaResponse>;
    isLoading?: boolean;
}

const VentaFormModal: React.FC<VentaFormModalProps> = ({
    isOpen,
    onClose,
    onSubmit,
    isLoading = false,
}) => {
    const { isMounted, handleClose, isVisible } = useAnimatedModal(
        isOpen,
        onClose
    );
    const [submitError, setSubmitError] = useState<string | null>(null);
    const suc = useSucEncargadoStore((s) => s.suc);
    const relacionPuntos = parseFloat(
        suc?.suc_relacion_puntos?.toString() || '0.001'
    );
    const { canManageBusiness } = useEncargadoCapabilities();
    const clienteSearch = useClienteCompraSearch();
    const { reset: resetClienteSearch, canContinue, selected, dniForAlta } =
        clienteSearch;

    const [showConfirmacion, setShowConfirmacion] = useState(false);
    const [ventaDataToConfirm, setVentaDataToConfirm] =
        useState<VentaDataToConfirm | null>(null);
    const [isConfirmandoVenta, setIsConfirmandoVenta] = useState(false);
    /** Evita que el form reaparezca al cerrar confirm antes de que caiga isOpen (URL). */
    const [formSuppressed, setFormSuppressed] = useState(false);

    const confirmacionModal = useAnimatedModal(showConfirmacion, () =>
        setShowConfirmacion(false)
    );

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
        setValue,
        setError,
        clearErrors,
    } = useForm<FormData>({
        resolver: zodResolver(compraSchema),
        defaultValues: {
            com_nro_ticket: '',
            com_monto: 0,
        },
    });

    const resetForm = useCallback(() => {
        reset();
        resetClienteSearch();
        setSubmitError(null);
        setShowConfirmacion(false);
        setVentaDataToConfirm(null);
        setIsConfirmandoVenta(false);
        setFormSuppressed(false);
    }, [reset, resetClienteSearch]);

    useResetOnOpenSession(isOpen, resetForm);

    const handlePrimerSubmit = (data: FormData) => {
        if (!selected || !canContinue) {
            setSubmitError('Seleccioná un cliente válido para continuar.');
            return;
        }

        const puntosAsignar = calcularPuntosOtorgados(
            data.com_monto,
            relacionPuntos
        );

        setVentaDataToConfirm({
            ...data,
            puntos_asignar: puntosAsignar,
            relacion_puntos: relacionPuntos,
            cliente: selected,
            ...(dniForAlta ? { usu_cli_dni: dniForAlta } : {}),
        });
        setSubmitError(null);
        setShowConfirmacion(true);
    };

    const closeEntireFlow = useCallback(() => {
        setFormSuppressed(true);
        setShowConfirmacion(false);
        setIsConfirmandoVenta(false);
        handleClose();
    }, [handleClose]);

    const handleConfirmarVenta = async () => {
        if (!ventaDataToConfirm) return;

        try {
            setSubmitError(null);
            setIsConfirmandoVenta(true);

            const payload: CompraFormData = {
                com_nro_ticket: ventaDataToConfirm.com_nro_ticket,
                com_monto: ventaDataToConfirm.com_monto,
                ...(ventaDataToConfirm.usu_cli_dni
                    ? { usu_cli_dni: ventaDataToConfirm.usu_cli_dni }
                    : { cli_id: ventaDataToConfirm.cliente.cli_id }),
            };

            await onSubmit(payload);
            closeEntireFlow();
        } catch (error) {
            setIsConfirmandoVenta(false);
            setShowConfirmacion(false);
            const { message, fields } = resolveVentaError(error);
            if (fields.length > 0) {
                // Vuelve al formulario con los datos marcados para corregirlos.
                fields.forEach(({ field, message: fieldMessage }, index) => {
                    setError(field, { type: 'server', message: fieldMessage }, { shouldFocus: index === 0 });
                });
                return;
            }
            setSubmitError(message);
        }
    };

    const handleVolverAtras = () => {
        setShowConfirmacion(false);
    };

    const handleCloseModal = () => {
        closeEntireFlow();
    };

    const handleGenerateTicket = () => {
        const newTicket = generateRandomTicket();
        setValue('com_nro_ticket', newTicket);
        clearErrors('com_nro_ticket');
    };

    const showFormShell =
        !showConfirmacion &&
        !formSuppressed &&
        !confirmacionModal.isMounted;

    const busy = isSubmitting || isLoading;

    if (!isOpen && !isMounted) return null;

    return (
        <>
            {showFormShell ? (
                <FlowModalShell
                    isMounted={isMounted}
                    isClosing={!isVisible}
                    onClose={handleCloseModal}
                    label="Registrar venta"
                    closeOnEscape={!isSubmitting}
                >
                    <FlowModalHeader
                        title="Registrar venta"
                        subtitle="Buscá el cliente e ingresá ticket y monto"
                        icon={<Receipt className="size-4" strokeWidth={2} aria-hidden />}
                        accent="brand"
                        onClose={handleCloseModal}
                        closeDisabled={busy}
                    />

                    <FlowModalBody className="space-y-4">
                        {submitError ? (
                            <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-danger-border)] bg-[var(--lp-color-danger-surface)] p-3">
                                <p className="text-sm font-medium text-[var(--lp-color-danger)]">
                                    {submitError}
                                </p>
                            </div>
                        ) : null}

                        <ClienteCompraSearchField
                            search={clienteSearch}
                            disabled={busy}
                            canReactivate={canManageBusiness}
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
                                        {...register('com_nro_ticket')}
                                        error={errors.com_nro_ticket?.message}
                                        placeholder="T-123456"
                                        icon={<Receipt size={16} />}
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={handleGenerateTicket}
                                    title="Generar ticket aleatorio"
                                    aria-label="Generar ticket aleatorio"
                                    className={cn(
                                        panelToolbarBtnClass('quiet'),
                                        'h-9 gap-1.5 px-3'
                                    )}
                                >
                                    <RefreshCw size={16} aria-hidden />
                                    <span className="hidden sm:inline">Generar</span>
                                </button>
                            </div>
                        </div>

                        <Input
                            label="Monto de la venta *"
                            variant="desktop"
                            compact
                            type="number"
                            step="0.01"
                            {...register('com_monto', {
                                valueAsNumber: true,
                            })}
                            error={errors.com_monto?.message}
                            placeholder="1500.50"
                            icon={<DollarSign size={16} />}
                        />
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
                            onClick={handleSubmit(handlePrimerSubmit)}
                            disabled={busy || !canContinue}
                            className={cn(panelToolbarBtnClass('primary'), 'gap-1.5')}
                        >
                            {busy ? (
                                <>
                                    <SpinnerLoader size="h-4 w-4" color="text-white" />
                                    Registrando...
                                </>
                            ) : (
                                'Continuar'
                            )}
                        </button>
                    </FlowModalFooter>
                </FlowModalShell>
            ) : null}

            <ConfirmacionVentaModal
                visibility={{
                    open: showConfirmacion,
                    mounted: confirmacionModal.isMounted,
                    closing: confirmacionModal.isClosing,
                }}
                onClose={handleCloseModal}
                onBack={handleVolverAtras}
                onConfirm={handleConfirmarVenta}
                ventaData={ventaDataToConfirm}
                busy={isConfirmandoVenta}
            />
        </>
    );
};

export const VentaFormModalContainer: React.FC<VentaFormModalProps> = (
    props
) => {
    return <VentaFormModal {...props} />;
};
