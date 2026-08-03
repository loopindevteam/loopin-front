import React, { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Button from '../ui/buttons/Button'; 
import Input from '../ui/inputs/Input'; 
import { CreditCard, Scan, Ticket, RefreshCw } from 'lucide-react';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { useModalA11y } from '@/hooks/useModalA11y';
import { useResetOnOpenSession } from '@/hooks/useResetOnOpenSession';
import SpinnerLoader from '../ui/SpinerLoader';
import { generateRandomTicket } from '@/utils/ticketGenerator';
import { logger } from '@/utils/logger';

const codigoSchema = z.object({
    dni: z
        .string()
        .min(7, 'El DNI debe tener al menos 7 dígitos')
        .max(8, 'El DNI no puede exceder 8 dígitos')
        .regex(/^\d+$/, 'El DNI solo puede contener números'),

    codigo: z
        .string()
        .min(1, 'El código es requerido')
        .max(50, 'El código no puede exceder 50 caracteres'),

    nroTicket: z
        .string()
        .min(1, 'El número de ticket es requerido')
        .max(50, 'El número de ticket no puede exceder 50 caracteres')
});

type FormData = z.infer<typeof codigoSchema>;

interface CanjeModalPaso1Props {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: { codigo: string; dni: string; nroTicket: string }) => Promise<void>;
    isLoading?: boolean;
    error?: string | null;
}

export const CanjeModalPaso1: React.FC<CanjeModalPaso1Props> = ({
    isOpen,
    onClose,
    onSubmit,
    isLoading = false,
    error = null
}) => {
    const { isMounted, isClosing, handleClose } = useAnimatedModal(isOpen, onClose);
    const [submitError, setSubmitError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
        setValue,
        clearErrors
    } = useForm<FormData>({
        resolver: zodResolver(codigoSchema),
        defaultValues: {
            dni: '',
            codigo: '',
            nroTicket: ''
        }
    });

    const resetForm = useCallback(() => {
        reset();
        setSubmitError(null);
    }, [reset]);

    useResetOnOpenSession(isOpen, resetForm);

    const handleFormSubmit = async (data: FormData) => {
        try {
            setSubmitError(null);

            await onSubmit(data);
            
        } catch (error: unknown) {
            // Manejar errores específicos del servidor
            let errorMessage = 'Error al validar el código';
            
            if (error && typeof error === 'object') {
                if ('response' in error && error.response && typeof error.response === 'object' && 'data' in error.response) {
                    const data = error.response.data as { detail?: string };
                    if (data.detail) errorMessage = data.detail;
                } else if ('detail' in error && typeof error.detail === 'string') {
                    errorMessage = error.detail;
                } else if ('message' in error && typeof error.message === 'string') {
                    errorMessage = error.message;
                }
            }
            
            setSubmitError(errorMessage);
            logger.error('Error al validar código', error, { category: 'api' });
        }
    };

    const handleCloseModal = () => {
        setSubmitError(null);
        handleClose();
    };

    const { containerRef } = useModalA11y({
        isOpen: isOpen && isMounted,
        onClose: handleCloseModal,
        closeOnEscape: !isSubmitting && !isLoading,
    });

    // TODO (backend): Confirmar que el endpoint de canje acepte tickets generados (T-XXXXXX);
    // si hoy exige un ticket real de compra, el aleatorio podría fallar en validación.
    const handleGenerateTicket = () => {
        const newTicket = generateRandomTicket();
        setValue('nroTicket', newTicket);
        clearErrors('nroTicket');
    };

    if (!isOpen && !isMounted) return null;

    // Usar el error del prop o el error local, priorizando el del prop
    const displayError = error || submitError;

    return (
        <div
            className={`fixed inset-0 z-9998 flex items-center justify-center transition-opacity duration-300 ease-out ${
                isMounted && !isClosing ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}>
            <button
                type="button"
                aria-label="Cerrar"
                className="absolute inset-0 w-full h-full border-0 p-0 bg-[var(--lp-color-overlay)] cursor-default"
                onClick={handleCloseModal}
            />
            <div
                ref={containerRef}
                role="dialog"
                aria-modal="true"
                aria-label="Verificar datos de canje"
                tabIndex={-1}
                className={`relative max-h-[90dvh] w-[95%] max-w-2xl overflow-y-auto rounded-2xl bg-[var(--violet)] p-4 text-[var(--white)] shadow-xl transition-all duration-300 sm:p-8 ${
                    isMounted && !isClosing
                        ? 'opacity-100 scale-100 translate-y-0'
                        : 'opacity-0 scale-95 translate-y-8'
                }`}
            >
                <div
                    className={`mb-6 flex items-center justify-between transition-all duration-500 delay-100 ${
                        isMounted && !isClosing
                            ? 'opacity-100 translate-y-0'
                            : 'opacity-0 -translate-y-4'
                    }`}
                >
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-[var(--violet-200)] p-2 text-[var(--violet-600)]">
                            <Scan size={24} />
                        </div>
                        <div>
                            <span className="rounded-lg bg-[var(--violet-200)] px-3 py-1 text-sm font-bold text-[var(--violet-600)]">
                                PASO 1
                            </span>
                            <h2 className="mt-1 text-2xl font-bold">
                                Verificar datos de canje
                            </h2>
                            <p className="mt-1 text-sm text-[var(--violet-200)]">
                                Ingresá DNI, código y ticket
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        aria-label="Cerrar"
                        className="p-2 text-[var(--white)] transition-transform hover:scale-110 active:scale-90"
                        onClick={handleCloseModal}
                        disabled={isSubmitting || isLoading}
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

                {displayError ? (
                    <div
                        className={`mb-6 rounded-lg border border-red-300 bg-red-100 p-4 transition-all duration-500 delay-150 ${
                            isMounted && !isClosing
                                ? 'opacity-100 translate-y-0'
                                : 'opacity-0 -translate-y-4'
                        }`}
                    >
                        <div className="flex items-center text-red-800">
                            <svg
                                className="mr-2 h-5 w-5 flex-shrink-0"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                            </svg>
                            <div>
                                <span className="font-medium">
                                    Error de validación
                                </span>
                                <p className="mt-1 text-sm">{displayError}</p>
                            </div>
                        </div>
                    </div>
                ) : null}

                <div className="space-y-6">
                    <div
                        className={`space-y-4 transition-all duration-500 delay-200 ${
                            isMounted && !isClosing
                                ? 'opacity-100 translate-y-0'
                                : 'opacity-0 -translate-y-4'
                        }`}
                    >
                        <Input
                            label="DNI del cliente *"
                            variant="modal"
                            {...register('dni')}
                            error={errors.dni?.message}
                            placeholder="12345678"
                            icon={<CreditCard size={16} />}
                            allowOnlyNumbers={true}
                            maxLength={8}
                        />

                        <Input
                            label="Código de canje *"
                            variant="modal"
                            {...register('codigo')}
                            error={errors.codigo?.message}
                            placeholder="ABCD1234 o código escaneado"
                            icon={<Scan size={16} />}
                        />

                        <div className="relative">
                            <Input
                                label="Número de ticket *"
                                variant="modal"
                                {...register('nroTicket')}
                                error={errors.nroTicket?.message}
                                placeholder="T-123456"
                                icon={<Ticket size={16} />}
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
                                Podés generar un número de ticket aleatorio
                            </p>
                        </div>
                    </div>

                    <div
                        className={`flex justify-end space-x-4 border-t border-[var(--violet-200)] pt-6 transition-all duration-500 delay-300 ${
                            isMounted && !isClosing
                                ? 'opacity-100 translate-y-0'
                                : 'opacity-0 -translate-y-4'
                        }`}
                    >
                        <Button
                            variant="modalQuiet"
                            onClick={handleCloseModal}
                            disabled={isSubmitting || isLoading}
                        >
                            Cancelar
                        </Button>

                        <Button
                            onClick={handleSubmit(handleFormSubmit)}
                            variant="light"
                            disabled={isSubmitting || isLoading}
                        >
                            {isSubmitting || isLoading ? (
                                <div className="flex items-center gap-2">
                                    <SpinnerLoader />
                                    Validando...
                                </div>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <Scan size={16} />
                                    Validar código
                                </div>
                            )}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};