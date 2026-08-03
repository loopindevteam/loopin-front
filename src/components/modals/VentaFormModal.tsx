"use client";

import React, { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Button from '../ui/buttons/Button';
import Input from '../ui/inputs/Input';
import { CompraFormData, CompraAltaResponse } from '@/types/venta';
import { Receipt, DollarSign, CreditCard, RefreshCw } from 'lucide-react';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { useModalA11y } from '@/hooks/useModalA11y';
import { useResetOnOpenSession } from '@/hooks/useResetOnOpenSession';
import SpinnerLoader from '../ui/SpinerLoader';
import { ConfirmacionVentaModal } from './ConfirmacionVentaModal';
import { generateRandomTicket } from '@/utils/ticketGenerator';
import { useSucEncargadoStore } from '@/stores/useSucEncargado';
import { calcularPuntosOtorgados } from '@/utils/utils';

const compraSchema = z.object({
    usu_cli_dni: z
        .string()
        .min(7, 'El DNI debe tener al menos 7 dígitos')
        .max(8, 'El DNI no puede exceder 8 dígitos')
        .regex(/^\d+$/, 'El DNI solo puede contener números'),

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
    const { suc } = useSucEncargadoStore();
    const relacionPuntos = parseFloat(
        suc?.suc_relacion_puntos?.toString() || '0.001'
    );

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
        clearErrors,
    } = useForm<FormData>({
        resolver: zodResolver(compraSchema),
        defaultValues: {
            usu_cli_dni: '',
            com_nro_ticket: '',
            com_monto: 0,
        },
    });

    const resetForm = useCallback(() => {
        reset();
        setSubmitError(null);
        setShowConfirmacion(false);
        setVentaDataToConfirm(null);
        setIsConfirmandoVenta(false);
        setFormSuppressed(false);
    }, [reset]);

    useResetOnOpenSession(isOpen, resetForm);

    const handlePrimerSubmit = (data: FormData) => {
        const puntosAsignar = calcularPuntosOtorgados(
            data.com_monto,
            relacionPuntos
        );

        setVentaDataToConfirm({
            ...data,
            puntos_asignar: puntosAsignar,
            relacion_puntos: relacionPuntos,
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
            await onSubmit(ventaDataToConfirm);
            closeEntireFlow();
        } catch (error) {
            setIsConfirmandoVenta(false);
            setShowConfirmacion(false);

            let errorMessage = 'Error al registrar la venta';

            if (error && typeof error === 'object') {
                if (
                    'response' in error &&
                    error.response &&
                    typeof error.response === 'object' &&
                    'data' in error.response
                ) {
                    const data = error.response.data as { detail?: string };
                    if (data.detail) errorMessage = data.detail;
                } else if (
                    'detail' in error &&
                    typeof error.detail === 'string'
                ) {
                    errorMessage = error.detail;
                } else if (
                    'message' in error &&
                    typeof error.message === 'string'
                ) {
                    errorMessage = error.message;
                }
            }

            setSubmitError(errorMessage);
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

    // Antes del early return de abajo: los hooks no pueden llamarse
    // condicionalmente (react-hooks/rules-of-hooks) — mismo bug que ya
    // tiene useListUrlState.ts en este repo, no repetirlo acá.
    const { containerRef } = useModalA11y({
        isOpen: isOpen && isMounted && showFormShell,
        onClose: handleCloseModal,
        closeOnEscape: !isSubmitting,
    });

    if (!isOpen && !isMounted) return null;

    return (
        <>
            {showFormShell ? (
                <div
                    className={`fixed inset-0 z-[10000] flex items-center justify-center transition-opacity duration-300 ease-out ${
                        isVisible
                            ? 'opacity-100'
                            : 'opacity-0 pointer-events-none'
                    }`}
                >
                    <button
                        type="button"
                        aria-label="Cerrar"
                        className="absolute inset-0 h-full w-full cursor-default border-0 bg-[var(--lp-color-overlay)] p-0"
                        onClick={handleCloseModal}
                    />
                    <div
                        ref={containerRef}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Registrar venta"
                        tabIndex={-1}
                        className={`relative max-h-[90dvh] w-[95%] max-w-2xl overflow-y-auto rounded-2xl bg-[var(--violet)] p-4 text-[var(--white)] shadow-xl transition-all duration-300 sm:p-8 ${
                            isVisible
                                ? 'translate-y-0 scale-100 opacity-100'
                                : 'translate-y-8 scale-95 opacity-0'
                        }`}
                    >
                        <div className="mb-6 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="rounded-lg bg-[var(--violet-200)] p-2 text-[var(--violet-600)]">
                                    <Receipt size={24} />
                                </div>
                                <h2 className="text-2xl font-bold">
                                    Registrar venta
                                </h2>
                            </div>

                            <button
                                type="button"
                                className="p-2 text-[var(--white)] transition-transform hover:scale-110 active:scale-90"
                                onClick={handleCloseModal}
                                disabled={isSubmitting || isLoading}
                                aria-label="Cerrar"
                            >
                                <svg
                                    className="h-6 w-6"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>
                        </div>

                        {submitError ? (
                            <div className="mb-6 rounded-lg border border-red-300 bg-red-100 p-4">
                                <p className="font-medium text-red-800">
                                    {submitError}
                                </p>
                            </div>
                        ) : null}

                        <div className="space-y-6">
                            <div className="space-y-4">
                                <Input
                                    label="DNI del cliente *"
                                    variant="modal"
                                    {...register('usu_cli_dni')}
                                    error={errors.usu_cli_dni?.message}
                                    placeholder="12345678"
                                    icon={<CreditCard size={16} />}
                                    allowOnlyNumbers={true}
                                    maxLength={8}
                                />

                                <div className="relative">
                                    <Input
                                        label="Número de ticket *"
                                        variant="modal"
                                        {...register('com_nro_ticket')}
                                        error={errors.com_nro_ticket?.message}
                                        placeholder="T-123456"
                                        icon={<Receipt size={16} />}
                                    />
                                    <button
                                        type="button"
                                        onClick={handleGenerateTicket}
                                        className="absolute right-3 top-[38px] text-[var(--violet-100)]/40 transition-all hover:scale-110 hover:text-[var(--violet-200)] active:scale-90"
                                        title="Generar ticket aleatorio"
                                    >
                                        <RefreshCw size={20} />
                                    </button>
                                    <p className="text-sm text-[var(--violet-100)]/50">
                                        Podés generar un número de ticket
                                        aleatorio
                                    </p>
                                </div>
                                <Input
                                    label="Monto de la venta *"
                                    variant="modal"
                                    type="number"
                                    step="0.01"
                                    {...register('com_monto', {
                                        valueAsNumber: true,
                                    })}
                                    error={errors.com_monto?.message}
                                    placeholder="1500.50"
                                    icon={<DollarSign size={16} />}
                                />
                            </div>

                            <div className="flex justify-end space-x-4 border-t border-[var(--violet-200)] pt-6">
                                <Button
                                    variant="modalQuiet"
                                    onClick={handleCloseModal}
                                    disabled={isSubmitting || isLoading}
                                >
                                    Cancelar
                                </Button>

                                <Button
                                    onClick={handleSubmit(handlePrimerSubmit)}
                                    variant="light"
                                    disabled={isSubmitting || isLoading}
                                >
                                    {isSubmitting || isLoading ? (
                                        <div className="flex items-center gap-2">
                                            <SpinnerLoader />
                                            Registrando...
                                        </div>
                                    ) : (
                                        'Continuar'
                                    )}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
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
