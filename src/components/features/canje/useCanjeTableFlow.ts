"use client";

import { useState, useCallback, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CanjeUnificado, ValidarCodigoClienteResponse, ValidarCodigoPromocionResponse } from '@/types/canje';
import { useToast } from '@/hooks/useToast';
import {
    TABLE_REFRESH_ERROR_FALLBACK,
    TABLE_REFRESH_SUCCESS_TOAST,
} from '@/components/table/tableRefreshConstants';
import { notifyError } from '@/lib/ui/notifyError';
import { logger } from '@/utils/logger';
import {
    resolveCanjeValidationError,
    type CanjeValidationFailure,
} from '@/lib/business/canje/resolveCanjeValidationError';

/** El paso 2 se abrió sin la validación del paso 1 (por ejemplo, se cerró el modal). */
const CANJE_SIN_VALIDACION_MESSAGE = 'Volvé a validar el código antes de confirmar el canje.';

interface CanjeValidationData {
    codigo: string;
    dni: string;
    nroTicket: string;
}

export interface UseCanjeTableFlowParams {
    validarCodigoCliente: (codigo: string, dni: string) => Promise<ValidarCodigoClienteResponse>;
    validarCodigoPromocion: (codigo: string, dni: string) => Promise<ValidarCodigoPromocionResponse>;
    resetValidaciones: () => void;
    isValidando: boolean;
    datosValidacionCliente: ValidarCodigoClienteResponse | null;
    datosValidacionPromocion: ValidarCodigoPromocionResponse | null;
    canjearCodigoCliente: (data: {
        usu_dni: string;
        cod_publico: string;
        cod_nro_ticket: string;
    }) => Promise<void>;
    canjearCodigoPromocion: (data: {
        usu_dni: string;
        cod_publico: string;
        cod_nro_ticket: string;
    }) => Promise<void>;
    isCanjeing: boolean;
    hookError: string | null;
    refreshAll: () => Promise<unknown>;
}

export function useCanjeTableFlow({
    validarCodigoCliente,
    validarCodigoPromocion,
    resetValidaciones,
    isValidando,
    datosValidacionCliente,
    datosValidacionPromocion,
    canjearCodigoCliente,
    canjearCodigoPromocion,
    isCanjeing,
    hookError,
    refreshAll,
}: UseCanjeTableFlowParams) {
    const { showToast } = useToast();
    const router = useRouter();
    const searchParams = useSearchParams();

    const [isPaso2Open, setIsPaso2Open] = useState(false);
    const isPaso1OpenFromUrl = searchParams.get('modal') === 'nuevo-canje';
    const isPaso1Open = isPaso1OpenFromUrl && !isPaso2Open;
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedCanje, setSelectedCanje] = useState<CanjeUnificado | null>(null);
    const [error, setError] = useState<string | null>(null);

    const formDataPaso1Ref = useRef<CanjeValidationData | null>(null);

    const openNuevoCanjeModal = useCallback(() => {
        const params = new URLSearchParams(searchParams.toString());
        params.set('modal', 'nuevo-canje');
        router.replace(`/res/canjes?${params.toString()}`, { scroll: false });
    }, [router, searchParams]);

    const handleNuevoCanje = useCallback(() => {
        resetValidaciones();
        formDataPaso1Ref.current = null;
        setError(null);
        openNuevoCanjeModal();
    }, [resetValidaciones, openNuevoCanjeModal]);

    const clearNuevoCanjeModalUrl = useCallback(() => {
        const params = new URLSearchParams(searchParams.toString());
        params.delete('modal');
        const qs = params.toString();
        router.replace(qs ? `/res/canjes?${qs}` : '/res/canjes', { scroll: false });
    }, [router, searchParams]);

    const handleDelete = useCallback((canje: CanjeUnificado) => {
        setSelectedCanje(canje);
        setIsDeleteDialogOpen(true);
    }, []);

    const handleConfirmDelete = async () => {
        if (selectedCanje) {
            try {
                setError(null);
                logger.log('Eliminar canje:', selectedCanje);
                showToast('Funcionalidad de anulación en desarrollo', 'info');
                setSelectedCanje(null);
                setIsDeleteDialogOpen(false);
            } catch (deleteError) {
                const errorMessage = deleteError instanceof Error ? deleteError.message : 'Error al anular canje';
                setError(errorMessage);
                showToast(errorMessage, 'error');
            }
        }
    };

    const handleClosePaso1 = useCallback(() => {
        clearNuevoCanjeModalUrl();
        setError(null);
        resetValidaciones();
        formDataPaso1Ref.current = null;
    }, [clearNuevoCanjeModalUrl, resetValidaciones]);

    const handleClosePaso2 = useCallback(() => {
        setIsPaso2Open(false);
        setError(null);
        resetValidaciones();
        formDataPaso1Ref.current = null;
    }, [resetValidaciones]);

    const handleCloseDeleteDialog = useCallback(() => {
        setIsDeleteDialogOpen(false);
        setSelectedCanje(null);
    }, []);

    const handleRefresh = async () => {
        try {
            await refreshAll();
            showToast(TABLE_REFRESH_SUCCESS_TOAST, 'success');
        } catch (refreshError) {
            logger.error('Error al actualizar canjes', refreshError, { category: 'api' });
            notifyError(refreshError, TABLE_REFRESH_ERROR_FALLBACK);
        }
    };

    /** Devuelve el motivo si va en un campo del formulario: lo marca el modal. */
    const handlePaso1Submit = async (
        data: CanjeValidationData
    ): Promise<CanjeValidationFailure | void> => {
        try {
            setError(null);
            formDataPaso1Ref.current = data;

            let validacionExitosa = false;

            try {
                await validarCodigoCliente(data.codigo, data.dni);
                validacionExitosa = true;
            } catch (errorCliente) {
                try {
                    await validarCodigoPromocion(data.codigo, data.dni);
                    validacionExitosa = true;
                } catch (errorPromocion) {
                    const failure = resolveCanjeValidationError(
                        errorCliente,
                        errorPromocion
                    );
                    if (failure.field) return failure;
                    setError(failure.message);
                    showToast(failure.message, 'error');
                    return;
                }
            }

            if (validacionExitosa) {
                clearNuevoCanjeModalUrl();
                setIsPaso2Open(true);
            }
        } catch (validationError) {
            const errorMessage =
                validationError instanceof Error
                    ? validationError.message
                    : 'Error durante la validación';
            setError(errorMessage);
            showToast(errorMessage, 'error');
        }
    };

    const handlePaso2Confirmar = async () => {
        const formDataPaso1 = formDataPaso1Ref.current;
        if (!formDataPaso1) {
            showToast(CANJE_SIN_VALIDACION_MESSAGE, 'error');
            return;
        }

        const esCliente = Boolean(datosValidacionCliente);
        const esPromocion = Boolean(datosValidacionPromocion);

        try {
            setError(null);

            if (esCliente) {
                await canjearCodigoCliente({
                    usu_dni: formDataPaso1.dni,
                    cod_publico: formDataPaso1.codigo,
                    cod_nro_ticket: formDataPaso1.nroTicket,
                });
            } else if (esPromocion) {
                await canjearCodigoPromocion({
                    usu_dni: formDataPaso1.dni,
                    cod_publico: formDataPaso1.codigo,
                    cod_nro_ticket: formDataPaso1.nroTicket,
                });
            } else {
                throw new Error(CANJE_SIN_VALIDACION_MESSAGE);
            }

            handleClosePaso2();
            showToast(
                esCliente
                    ? 'Canje confirmado correctamente'
                    : 'Canje promocional confirmado correctamente',
                'success',
                400
            );
        } catch (canjeError) {
            logger.error('Error en operación de canje', canjeError, {
                category: 'api',
            });

            const errorMessage =
                canjeError instanceof Error
                    ? canjeError.message
                    : 'Error al procesar el canje';
            setError(errorMessage);
            showToast(errorMessage, 'error', 200);
        }
    };

    const validacionParaPaso2 = datosValidacionCliente || datosValidacionPromocion;

    return {
        hookError,
        error,
        setError,
        isPaso1Open,
        isPaso2Open,
        isDeleteDialogOpen,
        selectedCanje,
        isValidando,
        isCanjeing,
        validacionParaPaso2,
        handleNuevoCanje,
        handleDelete,
        handleConfirmDelete,
        handleClosePaso1,
        handleClosePaso2,
        handleCloseDeleteDialog,
        handleRefresh,
        handlePaso1Submit,
        handlePaso2Confirmar,
    };
}
