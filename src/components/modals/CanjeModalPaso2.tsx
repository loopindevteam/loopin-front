"use client";

import React, { useState } from 'react';
import Button from '@/components/ui/buttons/Button';
import { CheckCircle } from 'lucide-react';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { useModalA11y } from '@/hooks/useModalA11y';
import { ValidarCodigoClienteResponse, ValidarCodigoPromocionResponse } from '@/types/canje';
import SpinnerLoader from '@/components/ui/SpinerLoader';
import { logger } from '@/utils/logger';
import { CanjeModalPaso2Header } from '@/components/modals/canje-paso2/CanjeModalPaso2Header';
import { CanjeModalPaso2Details } from '@/components/modals/canje-paso2/CanjeModalPaso2Details';

interface CanjeModalPaso2Props {
    isOpen: boolean;
    onClose: () => void;
    onConfirmar: () => Promise<void>;
    validacion: ValidarCodigoClienteResponse | ValidarCodigoPromocionResponse | null;
    isLoading?: boolean;
    error?: string | null;
}

export const CanjeModalPaso2: React.FC<CanjeModalPaso2Props> = ({
    isOpen,
    onClose,
    onConfirmar,
    validacion,
    isLoading = false,
    error = null
}) => {
    const { isMounted, isClosing, handleClose } = useAnimatedModal(isOpen, onClose);
    const [submitError, setSubmitError] = useState<string | null>(null);

    const { containerRef } = useModalA11y({
        isOpen: isOpen && isMounted,
        onClose: handleClose,
        closeOnEscape: !isLoading,
    });

    if (!validacion) return null;

    const handleConfirmar = async () => {
        try {
            setSubmitError(null);
            await onConfirmar();
        } catch (err: unknown) {
            let errorMessage = 'Error al confirmar el canje';
            const error = err as { response?: { data?: { detail?: string } }; detail?: string; message?: string };
            if (error.response?.data?.detail) {
                errorMessage = error.response.data.detail;
            } else if (error.detail) {
                errorMessage = error.detail;
            } else if (error.message) {
                errorMessage = error.message;
            }

            setSubmitError(errorMessage);
            logger.error('Error al confirmar canje', err, { category: 'api' });
        }
    };

    const handleCloseModal = () => {
        setSubmitError(null);
        handleClose();
    };

    if (!isOpen && !isMounted) return null;

    const esCodigoCliente = 'codigo_cliente' in validacion;
    const esCodigoPromocion = 'codigo_promocional' in validacion;

    const datosCliente = esCodigoCliente
        ? (validacion as ValidarCodigoClienteResponse).codigo_cliente
        : (validacion as ValidarCodigoPromocionResponse).cliente;

    const datosProducto = esCodigoCliente
        ? (validacion as ValidarCodigoClienteResponse).codigo_cliente.pro_nom
        : (validacion as ValidarCodigoPromocionResponse).codigo_promocional.pro_nom;

    const datosCodigo = esCodigoPromocion
        ? (validacion as ValidarCodigoPromocionResponse).codigo_promocional
        : null;

    const displayError = error || submitError;

    return (
        <div
            className={`fixed inset-0 z-9998 flex items-center justify-center transition-opacity duration-300 ease-out ${isMounted && !isClosing ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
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
                aria-label="Confirmar canje"
                tabIndex={-1}
                className={`relative max-h-[90dvh] w-[95%] max-w-2xl overflow-y-auto rounded-2xl bg-[var(--violet)] p-4 text-[var(--white)] shadow-xl transition-all duration-300 sm:p-8 ${
                    isMounted && !isClosing
                        ? 'opacity-100 scale-100 translate-y-0'
                        : 'opacity-0 scale-95 translate-y-8'
                }`}
            >
                <CanjeModalPaso2Header
                    isMounted={isMounted}
                    isClosing={isClosing}
                    esCodigoCliente={esCodigoCliente}
                    isLoading={isLoading}
                    onClose={handleCloseModal}
                />

                {displayError && (
                    <div
                        className={`mb-6 p-4 rounded-lg bg-red-100 border border-red-300 transition-all duration-500 delay-150 ${isMounted && !isClosing
                            ? "opacity-100 translate-y-0"
                            : "opacity-0 -translate-y-4"
                            }`}
                    >
                        <div className="flex items-center text-red-800">
                            <svg
                                className="w-5 h-5 mr-2 flex-shrink-0"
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
                                    Error al procesar el canje
                                </span>
                                <p className="text-sm mt-1">{displayError}</p>
                            </div>
                        </div>
                    </div>
                )}

                <CanjeModalPaso2Details
                    isMounted={isMounted}
                    isClosing={isClosing}
                    validacion={validacion}
                    esCodigoCliente={esCodigoCliente}
                    esCodigoPromocion={esCodigoPromocion}
                    datosCliente={datosCliente}
                    datosProducto={datosProducto}
                    datosCodigo={datosCodigo}
                />

                <div
                    className={`flex justify-end space-x-4 pt-6 border-t border-[var(--violet-200)] transition-all duration-500 delay-400 ${isMounted && !isClosing
                        ? "opacity-100 translate-y-0"
                        : "opacity-0 -translate-y-4"
                        }`}
                >
                    <Button
                        variant="modalQuiet"
                        onClick={handleCloseModal}
                        disabled={isLoading}
                    >
                        Cancelar
                    </Button>

                    <Button
                        onClick={handleConfirmar}
                        variant="light"
                        disabled={isLoading}
                        className="bg-green-600 hover:bg-green-700"
                    >
                        {isLoading ? (
                            <div className="flex items-center gap-2">
                                <SpinnerLoader />
                                Confirmando...
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <CheckCircle size={16} />
                                Confirmar canje
                            </div>
                        )}
                    </Button>
                </div>
            </div>
        </div>
    );
};
