"use client";

import React, { useState } from 'react';
import { CheckCircle } from 'lucide-react';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { ValidarCodigoClienteResponse, ValidarCodigoPromocionResponse } from '@/types/canje';
import SpinnerLoader from '@/components/ui/SpinerLoader';
import { logger } from '@/utils/logger';
import { CanjeModalPaso2Details } from '@/components/modals/canje-paso2/CanjeModalPaso2Details';
import {
    FlowModalBody,
    FlowModalFooter,
    FlowModalHeader,
    FlowModalShell,
} from '@/components/modals/FlowModalShell';
import { panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';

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
    error = null,
}) => {
    const { isMounted, isClosing, handleClose } = useAnimatedModal(isOpen, onClose);
    const [submitError, setSubmitError] = useState<string | null>(null);

    if (!validacion) return null;

    const handleConfirmar = async () => {
        try {
            setSubmitError(null);
            await onConfirmar();
        } catch (err: unknown) {
            let errorMessage = 'Error al confirmar el canje';
            const error = err as {
                response?: { data?: { detail?: string } };
                detail?: string;
                message?: string;
            };
            if (error.response?.data?.detail) errorMessage = error.response.data.detail;
            else if (error.detail) errorMessage = error.detail;
            else if (error.message) errorMessage = error.message;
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
        : (validacion as ValidarCodigoPromocionResponse).codigo_promocional.cod_prom_nom;

    const datosCodigo = esCodigoPromocion
        ? (validacion as ValidarCodigoPromocionResponse).codigo_promocional
        : null;

    const displayError = error || submitError;

    return (
        <FlowModalShell
            isMounted={isMounted}
            isClosing={isClosing}
            onClose={handleCloseModal}
            label="Confirmar canje"
            closeOnEscape={!isLoading}
            zClass="z-[9998]"
        >
            <FlowModalHeader
                step="PASO 2"
                title="Confirmar canje"
                subtitle={esCodigoCliente ? 'Canje por puntos' : 'Canje promocional'}
                icon={<CheckCircle className="size-4" strokeWidth={2} aria-hidden />}
                accent="success"
                onClose={handleCloseModal}
                closeDisabled={isLoading}
            />

            <FlowModalBody className="space-y-4">
                {displayError ? (
                    <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-danger-border)] bg-[var(--lp-color-danger-surface)] p-3 text-sm text-[var(--lp-color-danger)]">
                        <p className="font-medium">Error al procesar el canje</p>
                        <p className="mt-1">{displayError}</p>
                    </div>
                ) : null}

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
            </FlowModalBody>

            <FlowModalFooter>
                <button
                    type="button"
                    onClick={handleCloseModal}
                    disabled={isLoading}
                    className={panelToolbarBtnClass('quiet')}
                >
                    Cancelar
                </button>
                <button
                    type="button"
                    onClick={() => void handleConfirmar()}
                    disabled={isLoading}
                    className={cn(panelToolbarBtnClass('primary'), 'gap-1.5')}
                >
                    {isLoading ? (
                        <>
                            <SpinnerLoader size="h-4 w-4" color="text-white" />
                            Confirmando...
                        </>
                    ) : (
                        <>
                            <CheckCircle className="size-4" aria-hidden />
                            Confirmar canje
                        </>
                    )}
                </button>
            </FlowModalFooter>
        </FlowModalShell>
    );
};
