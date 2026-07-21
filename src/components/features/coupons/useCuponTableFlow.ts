"use client";

import { useCallback, useMemo, useState } from 'react';
import {
    CuponView,
    PromocionSubtipo,
    TipoCupon,
    CreateCuponPromocionRequest,
    CreateCuponPuntosRequest,
} from '@/types/codigos';
import { Product, isProductoTipoCumpleanos } from '@/types/product';
import { useToast } from '@/hooks/useToast';
import { TABLE_REFRESH_SUCCESS_TOAST } from '@/components/table/tableRefreshConstants';
import { logger } from '@/utils/logger';
import { getErrorMessage } from '@/types/api-error';
import {
    resolvePlanLimitMutationMessage,
    resolvePlanUpgradeRequiredPrompt,
    type PlanUpgradeRequiredPrompt,
} from '@/lib/business/plan';
import { CreateCuponPromocionFormData } from '@/components/modals/CuponModalStep3Promocion';
import { CreateCuponPuntosFormData } from '@/components/modals/CuponModalPaso2Puntos';
import { ESTADO_OPTIONS } from './cuponTableConstants';
import { CuponModalState } from './CuponTableModals';

export interface UseCuponTableFlowParams {
    tipoVista: 'todos' | 'promocional' | 'puntos';
    estadoPromocional: number;
    estadoPuntos: number;
    setEstadoPromocional: (estado: number) => void;
    setEstadoPuntos: (estado: number) => void;
    refreshAll: () => Promise<void>;
    refreshPromocionales: () => Promise<void>;
    refreshPuntos: () => Promise<void>;
    createCuponPromocion: (data: CreateCuponPromocionRequest) => Promise<void>;
    createCuponPuntos: (data: CreateCuponPuntosRequest) => Promise<void>;
    updateEstadoCupon: (codId: number, nuevoEstado: number, tipo: CuponView['tipo']) => Promise<void>;
    productosTableData: Product[];
}

export function useCuponTableFlow({
    tipoVista,
    estadoPromocional,
    estadoPuntos,
    setEstadoPromocional,
    setEstadoPuntos,
    refreshAll,
    refreshPromocionales,
    refreshPuntos,
    createCuponPromocion,
    createCuponPuntos,
    updateEstadoCupon,
    productosTableData,
}: UseCuponTableFlowParams) {
    const { showToast } = useToast();

    const [currentModal, setCurrentModal] = useState<CuponModalState>('none');
    const [promocionSubtipo, setPromocionSubtipo] = useState<PromocionSubtipo | null>(null);
    const [selectedProducto, setSelectedProducto] = useState<Product | null>(null);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedCupon, setSelectedCupon] = useState<CuponView | null>(null);
    const [isUpdateEstadoModalOpen, setIsUpdateEstadoModalOpen] = useState(false);
    const [cuponToUpdateEstado, setCuponToUpdateEstado] = useState<CuponView | null>(null);
    const [planUpgradePrompt, setPlanUpgradePrompt] =
        useState<PlanUpgradeRequiredPrompt | null>(null);

    /** Cumpleaños: solo `pro_tip_id === 3`. Descuento: todos menos tipo 3. */
    const productosParaPromocion = useMemo(() => {
        if (!promocionSubtipo) return productosTableData;
        if (promocionSubtipo === 'cumpleanos') {
            return productosTableData.filter(isProductoTipoCumpleanos);
        }
        return productosTableData.filter((p) => !isProductoTipoCumpleanos(p));
    }, [productosTableData, promocionSubtipo]);

    const promocionProductosStepSubtitle =
        promocionSubtipo === 'cumpleanos'
            ? 'Solo productos tipo regalo (cumpleaños). Elegí uno para el cupón.'
            : promocionSubtipo === 'descuento'
              ? 'Productos con descuento (se excluyen los solo regalo). Elegí uno.'
              : undefined;

    const promocionProductosEmptyHint =
        promocionSubtipo === 'cumpleanos'
            ? 'No hay productos regalo en esta sucursal. Creá uno con tipo cumpleaños o revisá el catálogo.'
            : promocionSubtipo === 'descuento'
              ? 'No hay productos disponibles para descuento en esta sucursal.'
              : undefined;

    const handleNuevoCupon = () => {
        setCurrentModal('step1');
        setPromocionSubtipo(null);
        setSelectedProducto(null);
    };

    const handleSelectTipoCupon = (tipo: TipoCupon) => {
        if (tipo === 'promocion') {
            setCurrentModal('step2-promo-tipo');
        } else {
            setCurrentModal('step2-puntos');
        }
    };

    const handleSelectPromocionSubtipo = (subtipo: PromocionSubtipo) => {
        setPromocionSubtipo(subtipo);
        setCurrentModal('step2-productos');
    };

    const handleBackFromPromoTipoToStep1 = () => {
        setCurrentModal('step1');
        setPromocionSubtipo(null);
        setSelectedProducto(null);
    };

    const handleBackToStep1 = () => {
        setCurrentModal('step1');
        setPromocionSubtipo(null);
        setSelectedProducto(null);
    };

    const handleBackFromProductosToPromoTipo = () => {
        setCurrentModal('step2-promo-tipo');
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
        context: 'cupon_promocion' | 'cupon_puntos' | 'cupon_cumpleanos'
    ): boolean => {
        const prompt = resolvePlanUpgradeRequiredPrompt(error, context);
        if (!prompt) return false;
        setPlanUpgradePrompt(prompt);
        return true;
    };

    const handleClosePlanUpgradeDialog = () => {
        setPlanUpgradePrompt(null);
    };

    const handleSubmitPromocion = async (data: CreateCuponPromocionFormData) => {
        const limitContext =
            promocionSubtipo === 'cumpleanos' ? 'cupon_cumpleanos' : 'cupon_promocion';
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
            setPromocionSubtipo(null);
            setSelectedProducto(null);

            showToast('Cupón promocional creado exitosamente', 'success', 400);
        } catch (submitError: unknown) {
            logger.error('Error creating promocional', submitError, { category: 'api' });
            if (openPlanUpgradeIfNeeded(submitError, limitContext)) {
                throw submitError;
            }
            const planLimitMessage = resolvePlanLimitMutationMessage(
                submitError,
                limitContext
            );
            showToast(
                planLimitMessage ??
                    getErrorMessage(submitError, 'Error al crear el cupón promocional'),
                'error',
                200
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

            await createCuponPuntos(requestData);

            setCurrentModal('none');

            showToast(
                `Cupón de puntos "${data.cod_pun_publico}" creado exitosamente`,
                'success',
                400
            );
        } catch (submitError: unknown) {
            logger.error('Error creating puntos', submitError, { category: 'api' });
            if (openPlanUpgradeIfNeeded(submitError, 'cupon_puntos')) {
                throw submitError;
            }
            const planLimitMessage = resolvePlanLimitMutationMessage(
                submitError,
                'cupon_puntos'
            );
            showToast(
                planLimitMessage ??
                    getErrorMessage(submitError, 'Error al crear el cupón de puntos'),
                'error',
                200
            );
            throw submitError;
        }
    };

    const handleCloseAllModals = () => {
        setCurrentModal('none');
        setPromocionSubtipo(null);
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
            showToast('No se puede actualizar el estado: falta el ID del cupón', 'error', 200);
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
            if (openPlanUpgradeIfNeeded(updateError, limitContext)) {
                return;
            }
            const planLimitMessage = resolvePlanLimitMutationMessage(
                updateError,
                limitContext
            );
            showToast(
                planLimitMessage ??
                    getErrorMessage(updateError, 'Error al actualizar el estado del cupón'),
                'error',
                200
            );
        }
    };

    const handleCloseUpdateEstadoModal = () => {
        setIsUpdateEstadoModalOpen(false);
        setCuponToUpdateEstado(null);
    };

    const handleEdit = useCallback((cupon: CuponView) => {
        handleUpdateEstado(cupon);
    }, [handleUpdateEstado]);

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
        } catch {
            showToast('Error al actualizar datos', 'error');
        }
    };

    const handleEstadoChange = (nuevoEstado: string | number) => {
        const estado = typeof nuevoEstado === 'string' ? parseInt(nuevoEstado) : nuevoEstado;

        if (tipoVista === 'promocional') {
            setEstadoPromocional(estado);
        } else if (tipoVista === 'puntos') {
            setEstadoPuntos(estado);
        } else {
            setEstadoPromocional(estado);
            setEstadoPuntos(estado);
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
        promocionSubtipo,
        selectedProducto,
        isDeleteDialogOpen,
        selectedCupon,
        isUpdateEstadoModalOpen,
        cuponToUpdateEstado,
        planUpgradePrompt,
        productosParaPromocion,
        promocionProductosStepSubtitle,
        promocionProductosEmptyHint,
        handleNuevoCupon,
        handleSelectTipoCupon,
        handleSelectPromocionSubtipo,
        handleBackFromPromoTipoToStep1,
        handleBackToStep1,
        handleBackFromProductosToPromoTipo,
        handleBackToStep2,
        handleSelectProducto,
        handleSubmitPromocion,
        handleSubmitPuntos,
        handleCloseAllModals,
        handleClosePlanUpgradeDialog,
        handleConfirmUpdateEstado,
        handleCloseUpdateEstadoModal,
        handleEdit,
        handleDelete,
        handleConfirmDelete,
        handleCloseDeleteDialog,
        handleRefresh,
        handleEstadoChange,
        getEstadoActual,
    };
}
