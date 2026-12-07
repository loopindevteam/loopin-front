"use client";

import { useCallback, useMemo, useState } from 'react';
import {
    CuponView,
    TipoCupon,
    CreateCuponPromocionRequest,
    CreateCuponPuntosRequest,
    CreateCuponPuntosResponse,
    RecargarCuponRequest,
    RecargarCuponResponse,
    PatchCodigoPromocionRequest,
} from '@/types/codigos';
import { Product, isProductoTipoCumpleanos } from '@/types/product';
import { useToast } from '@/hooks/useToast';
import {
    TABLE_REFRESH_ERROR_FALLBACK,
    TABLE_REFRESH_SUCCESS_TOAST,
} from '@/components/table/tableRefreshConstants';
import { notifyError } from '@/lib/ui/notifyError';
import { logger } from '@/utils/logger';
import { getErrorMessage } from '@/types/api-error';
import {
    resolvePlanLimitMutationMessage,
    resolvePlanUpgradeRequiredPrompt,
    type PlanUpgradeRequiredPrompt,
} from '@/lib/business/plan';
import { usePlanEcosystem } from '@/components/business/plan';
import { CreateCuponPromocionFormData } from '@/components/modals/CuponModalStep3Promocion';
import { CreateCuponPuntosFormData } from '@/components/modals/CuponModalPaso2Puntos';
import type { RecargarCuponPayload } from '@/components/modals/RecargarCuponModal';
import { ESTADO_OPTIONS, parseEstadoCuponEncargado } from './cuponTableConstants';
import { CuponModalState } from './CuponTableModals';
import type { CuponUpdatePayload } from '@/hooks/useCuponMutations';
import type { ServerFieldMap } from '@/lib/forms/applyServerErrors';
import {
    marksFormField,
    PROMOCION_ALTA_SERVER_FIELDS,
    PROMOCION_BENEFICIO_SERVER_FIELDS,
    PROMOCION_EDICION_SERVER_FIELDS,
    PUNTOS_ALTA_SERVER_FIELDS,
    RECARGA_SERVER_FIELDS,
} from '@/lib/business/promotions/couponServerFields';

/** La fila del cupón no trae su id: la tabla quedó desactualizada. */
const CUPON_NO_ENCONTRADO_MESSAGE =
    'No encontramos este cupón. Refrescá la tabla y volvé a intentar.';

export interface UseCuponTableFlowParams {
    tipoVista: 'todos' | 'promocional' | 'puntos';
    estadoPromocional: number;
    estadoPuntos: number;
    setEstadoPromocional: (estado: number) => void;
    setEstadoPuntos: (estado: number) => void;
    setEstadosFiltro: (estado: number) => void;
    refreshAll: () => Promise<void>;
    refreshPromocionales: () => Promise<void>;
    refreshPuntos: () => Promise<void>;
    createCuponPromocion: (data: CreateCuponPromocionRequest) => Promise<void>;
    createCuponPuntos: (
        data: CreateCuponPuntosRequest
    ) => Promise<CreateCuponPuntosResponse>;
    updateCupon: (
        id: string,
        tipo: CuponView['tipo'],
        data: CuponUpdatePayload
    ) => Promise<void>;
    updateEstadoCupon: (codId: number, nuevoEstado: number, tipo: CuponView['tipo']) => Promise<void>;
    recargarCupon: (
        codId: number,
        tipo: CuponView['tipo'],
        data: RecargarCuponRequest
    ) => Promise<RecargarCuponResponse>;
    productosTableData: Product[];
}

export function useCuponTableFlow({
    tipoVista,
    estadoPromocional,
    estadoPuntos,
    setEstadoPromocional,
    setEstadoPuntos,
    setEstadosFiltro,
    refreshAll,
    refreshPromocionales,
    refreshPuntos,
    createCuponPromocion,
    createCuponPuntos,
    updateCupon,
    updateEstadoCupon,
    recargarCupon,
    productosTableData,
}: UseCuponTableFlowParams) {
    const { showToast } = useToast();
    const { refreshCompliance } = usePlanEcosystem();

    const [currentModal, setCurrentModal] = useState<CuponModalState>('none');
    const [selectedProducto, setSelectedProducto] = useState<Product | null>(null);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedCupon, setSelectedCupon] = useState<CuponView | null>(null);
    const [isUpdateEstadoModalOpen, setIsUpdateEstadoModalOpen] = useState(false);
    const [cuponToUpdateEstado, setCuponToUpdateEstado] = useState<CuponView | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [cuponToEdit, setCuponToEdit] = useState<CuponView | null>(null);
    const [isRecargarModalOpen, setIsRecargarModalOpen] = useState(false);
    const [cuponToRecargar, setCuponToRecargar] = useState<CuponView | null>(null);
    const [planUpgradePrompt, setPlanUpgradePrompt] =
        useState<PlanUpgradeRequiredPrompt | null>(null);

    /** El producto tipo `3` (cumpleaños) tiene su propio flujo de configuración; se excluye siempre. */
    const productosParaPromocion = useMemo(
        () => productosTableData.filter((p) => !isProductoTipoCumpleanos(p)),
        [productosTableData]
    );

    const promocionProductosStepSubtitle =
        'Productos con descuento (se excluyen los solo regalo). Elegí uno.';

    const promocionProductosEmptyHint =
        'No hay productos disponibles para descuento en esta sucursal.';

    const handleNuevoCupon = () => {
        setCurrentModal('step1');
        setSelectedProducto(null);
    };

    const handleSelectTipoCupon = (tipo: TipoCupon) => {
        if (tipo === 'promocion') {
            setCurrentModal('step2-productos');
        } else {
            setCurrentModal('step2-puntos');
        }
    };

    const handleBackToStep1 = () => {
        setCurrentModal('step1');
        setSelectedProducto(null);
    };

    const handleBackFromProductosToStep1 = () => {
        setCurrentModal('step1');
        setSelectedProducto(null);
    };

    const handleBackToStep2 = () => {
        setCurrentModal('step2-productos');
    };

    const handleSelectProducto = (producto: Product) => {
        setSelectedProducto(producto);
        setCurrentModal('step3-promocion');
    };

    const openPlanUpgradeIfNeeded = (
        error: unknown,
        context: 'cupon_promocion' | 'cupon_puntos'
    ): boolean => {
        const prompt = resolvePlanUpgradeRequiredPrompt(error, context);
        if (!prompt) return false;
        setPlanUpgradePrompt(prompt);
        return true;
    };

    const handleClosePlanUpgradeDialog = () => {
        setPlanUpgradePrompt(null);
    };

    /**
     * Si el error es de límite de plan, abre el diálogo de upgrade; si no, muestra un toast
     * con el mensaje más específico disponible. Mismo patrón que se repetía en submit
     * promoción/puntos y en confirmar cambio de estado.
     */
    const resolveAndToastCuponError = (
        error: unknown,
        limitContext: 'cupon_promocion' | 'cupon_puntos',
        fallbackMessage: string,
        /** Campos que marca el modal: si el error es de uno, no hace falta el toast. */
        formFields: ServerFieldMap[] = []
    ): void => {
        if (openPlanUpgradeIfNeeded(error, limitContext)) return;
        if (marksFormField(error, ...formFields)) return;
        const planLimitMessage = resolvePlanLimitMutationMessage(error, limitContext);
        showToast(planLimitMessage ?? getErrorMessage(error, fallbackMessage), 'error', 200);
    };

    const handleSubmitPromocion = async (data: CreateCuponPromocionFormData) => {
        const limitContext = 'cupon_promocion' as const;
        try {
            const requestData: CreateCuponPromocionRequest = {
                pro_id: data.pro_id,
                cod_prom_nom: data.cod_prom_nom,
                cod_prom_publico: data.cod_prom_nom,
                cod_prom_desc: data.cod_prom_desc,
                cod_prom_fecha_expiracion: data.cod_prom_fecha_expiracion,
                cod_prom_uso_max: data.cod_prom_uso_max,
                cod_prom_tyc: data.cod_prom_tyc,
            };

            await createCuponPromocion(requestData);

            setCurrentModal('none');
            setSelectedProducto(null);

            showToast('Cupón promocional creado exitosamente', 'success', 400);
        } catch (submitError: unknown) {
            logger.error('Error creating promocional', submitError, { category: 'api' });
            resolveAndToastCuponError(
                submitError,
                limitContext,
                'Error al crear el cupón promocional',
                [PROMOCION_ALTA_SERVER_FIELDS, PROMOCION_BENEFICIO_SERVER_FIELDS]
            );
            throw submitError;
        }
    };

    const handleSubmitPuntos = async (data: CreateCuponPuntosFormData) => {
        try {
            const requestData: CreateCuponPuntosRequest = {
                cod_pun_publico: data.cod_pun_publico,
                cod_pun_fecha_expiracion: data.cod_pun_fecha_expiracion,
                cod_pun_uso_max: data.cod_pun_uso_max,
                cod_pun_cant: data.cod_pun_cant,
            };

            const result = await createCuponPuntos(requestData);
            const codigoCompleto =
                result?.codigo_cupon?.trim() || data.cod_pun_publico;

            setCurrentModal('none');

            showToast(
                `Cupón de puntos "${codigoCompleto}" creado exitosamente`,
                'success',
                400
            );
        } catch (submitError: unknown) {
            logger.error('Error creating puntos', submitError, { category: 'api' });
            resolveAndToastCuponError(
                submitError,
                'cupon_puntos',
                'Error al crear el cupón de puntos',
                [PUNTOS_ALTA_SERVER_FIELDS]
            );
            throw submitError;
        }
    };

    const handleCloseAllModals = () => {
        setCurrentModal('none');
        setSelectedProducto(null);
        setPlanUpgradePrompt(null);
    };

    const handleUpdateEstado = useCallback((cupon: CuponView) => {
        setCuponToUpdateEstado(cupon);
        setIsUpdateEstadoModalOpen(true);
    }, []);

    const handleConfirmUpdateEstado = async (nuevoEstado: number) => {
        if (!cuponToUpdateEstado) return;

        if (!cuponToUpdateEstado.cod_id) {
            showToast(CUPON_NO_ENCONTRADO_MESSAGE, 'error', 200);
            return;
        }

        try {
            await updateEstadoCupon(
                Number(cuponToUpdateEstado.cod_id),
                nuevoEstado,
                cuponToUpdateEstado.tipo
            );

            setIsUpdateEstadoModalOpen(false);
            setCuponToUpdateEstado(null);

            const estadoLabel = ESTADO_OPTIONS.find((opt) => opt.value === nuevoEstado)?.label || 'actualizado';
            showToast(
                `Estado del cupón "${cuponToUpdateEstado.codigo_publico}" cambiado a ${estadoLabel}`,
                'success',
                400
            );
        } catch (updateError: unknown) {
            logger.error('Error updating estado', updateError, { category: 'api' });
            const limitContext =
                cuponToUpdateEstado.tipo === 'puntos' ? 'cupon_puntos' : 'cupon_promocion';
            resolveAndToastCuponError(
                updateError,
                limitContext,
                'Error al actualizar el estado del cupón'
            );
        }
    };

    const handleCloseUpdateEstadoModal = () => {
        setIsUpdateEstadoModalOpen(false);
        setCuponToUpdateEstado(null);
    };

    const handleOpenRecargar = useCallback((cupon: CuponView) => {
        setCuponToRecargar(cupon);
        setIsRecargarModalOpen(true);
    }, []);

    const handleCloseRecargarModal = () => {
        setIsRecargarModalOpen(false);
        setCuponToRecargar(null);
    };

    const handleConfirmRecargar = async (data: RecargarCuponPayload) => {
        if (!cuponToRecargar) return;

        if (!cuponToRecargar.cod_id) {
            showToast(CUPON_NO_ENCONTRADO_MESSAGE, 'error', 200);
            return;
        }

        try {
            await recargarCupon(Number(cuponToRecargar.cod_id), cuponToRecargar.tipo, data);

            setIsRecargarModalOpen(false);
            setCuponToRecargar(null);

            showToast(
                `Se agregaron ${data.usos_a_agregar} usos al cupón "${cuponToRecargar.codigo_publico}"`,
                'success',
                400
            );

            // La recarga puede reactivar un cupón vencido/agotado y afectar los límites del plan;
            // best-effort, no debe romper el flujo si falla (mismo patrón que otras mutations de plan).
            try {
                await refreshCompliance();
            } catch (complianceError) {
                logger.error('Error refreshing compliance after recarga', complianceError, {
                    category: 'api',
                });
            }
        } catch (recargaError: unknown) {
            logger.error('Error recargando cupón', recargaError, { category: 'api' });
            const limitContext =
                cuponToRecargar.tipo === 'puntos' ? 'cupon_puntos' : 'cupon_promocion';
            resolveAndToastCuponError(
                recargaError,
                limitContext,
                'Error al recargar el cupón',
                [RECARGA_SERVER_FIELDS]
            );
            throw recargaError;
        }
    };

    const handleEdit = useCallback((cupon: CuponView) => {
        if (cupon.tipo !== 'promocional') {
            handleUpdateEstado(cupon);
            return;
        }
        setCuponToEdit(cupon);
        setIsEditModalOpen(true);
    }, [handleUpdateEstado]);

    const handleCloseEditModal = () => {
        setIsEditModalOpen(false);
        setCuponToEdit(null);
    };

    const handleConfirmEdit = async (data: PatchCodigoPromocionRequest) => {
        if (!cuponToEdit) return;

        if (!cuponToEdit.cod_id) {
            showToast(CUPON_NO_ENCONTRADO_MESSAGE, 'error', 200);
            return;
        }

        try {
            await updateCupon(String(cuponToEdit.cod_id), 'promocional', data);

            setIsEditModalOpen(false);
            setCuponToEdit(null);

            showToast(
                `Cupón "${cuponToEdit.codigo_publico}" actualizado`,
                'success',
                400
            );
        } catch (editError: unknown) {
            logger.error('Error editing cupon', editError, { category: 'api' });
            resolveAndToastCuponError(
                editError,
                'cupon_promocion',
                'Error al editar el cupón promocional',
                [PROMOCION_EDICION_SERVER_FIELDS, PROMOCION_BENEFICIO_SERVER_FIELDS]
            );
            throw editError;
        }
    };

    const handleDelete = useCallback((cupon: CuponView) => {
        setSelectedCupon(cupon);
        setIsDeleteDialogOpen(true);
    }, []);

    const handleConfirmDelete = async () => {
        if (selectedCupon) {
            try {
                logger.log('Eliminar cupón:', selectedCupon);
                showToast('Función de eliminación en desarrollo', 'info');
                setSelectedCupon(null);
                setIsDeleteDialogOpen(false);
            } catch (deleteError) {
                logger.error('Error deleting cupon', deleteError, { category: 'api' });
                showToast('Error al eliminar el cupón', 'error');
            }
        }
    };

    const handleCloseDeleteDialog = () => {
        setIsDeleteDialogOpen(false);
        setSelectedCupon(null);
    };

    const handleRefresh = async () => {
        try {
            switch (tipoVista) {
                case 'promocional':
                    await refreshPromocionales();
                    break;
                case 'puntos':
                    await refreshPuntos();
                    break;
                default:
                    await refreshAll();
                    break;
            }
            showToast(TABLE_REFRESH_SUCCESS_TOAST, 'success');
        } catch (error) {
            logger.error('Error al actualizar cupones', error, { category: 'api' });
            notifyError(error, TABLE_REFRESH_ERROR_FALLBACK);
        }
    };

    const handleEstadoChange = (nuevoEstado: string | number) => {
        const estado = parseEstadoCuponEncargado(nuevoEstado);

        if (tipoVista === 'promocional') {
            setEstadoPromocional(estado);
        } else if (tipoVista === 'puntos') {
            setEstadoPuntos(estado);
        } else {
            setEstadosFiltro(estado);
        }
    };

    const getEstadoActual = (): number => {
        if (tipoVista === 'promocional') {
            return estadoPromocional;
        } else if (tipoVista === 'puntos') {
            return estadoPuntos;
        } else {
            return estadoPromocional === estadoPuntos ? estadoPromocional : estadoPromocional;
        }
    };

    return {
        currentModal,
        selectedProducto,
        isDeleteDialogOpen,
        selectedCupon,
        isUpdateEstadoModalOpen,
        cuponToUpdateEstado,
        isEditModalOpen,
        cuponToEdit,
        isRecargarModalOpen,
        cuponToRecargar,
        planUpgradePrompt,
        productosParaPromocion,
        promocionProductosStepSubtitle,
        promocionProductosEmptyHint,
        handleNuevoCupon,
        handleSelectTipoCupon,
        handleBackToStep1,
        handleBackFromProductosToStep1,
        handleBackToStep2,
        handleSelectProducto,
        handleSubmitPromocion,
        handleSubmitPuntos,
        handleCloseAllModals,
        handleClosePlanUpgradeDialog,
        handleUpdateEstado,
        handleConfirmUpdateEstado,
        handleCloseUpdateEstadoModal,
        handleOpenRecargar,
        handleCloseRecargarModal,
        handleConfirmRecargar,
        handleEdit,
        handleCloseEditModal,
        handleConfirmEdit,
        handleDelete,
        handleConfirmDelete,
        handleCloseDeleteDialog,
        handleRefresh,
        handleEstadoChange,
        getEstadoActual,
    };
}
