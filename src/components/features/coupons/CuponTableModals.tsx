"use client";

import React from 'react';
import { ConfirmDialog } from '@/components/modals/ConfirmDialog';
import { CuponModalStep1 } from '@/components/modals/CuponModalPaso1';
import { CuponModalStep2PromocionTipo } from '@/components/modals/CuponModalStep2PromocionTipo';
import { CuponModalStep2Productos } from '@/components/modals/CuponModalStep2Productos';
import { CuponModalStep3Promocion, CreateCuponPromocionFormData } from '@/components/modals/CuponModalStep3Promocion';
import { CreateCuponPuntosFormData, CuponModalStep2Puntos } from '@/components/modals/CuponModalPaso2Puntos';
import { UpdateEstadoCuponModal } from '@/components/modals/UpdateEstadoCuponModal';
import { PlanUpgradeRequiredDialog } from '@/components/business/plan';
import type { PlanUpgradeRequiredPrompt } from '@/lib/business/plan';
import { CuponView, PromocionSubtipo, TipoCupon } from '@/types/codigos';
import { Product } from '@/types/product';

export type CuponModalState =
    | 'none'
    | 'step1'
    | 'step2-promo-tipo'
    | 'step2-productos'
    | 'step3-promocion'
    | 'step2-puntos';

export type CuponTableAsyncUi = {
    creating: boolean;
    updateEstadoOpen: boolean;
    updatingEstado: boolean;
    deleteDialogOpen: boolean;
};

interface CuponTableModalsProps {
    currentModal: CuponModalState;
    promocionSubtipo: PromocionSubtipo | null;
    selectedProducto: Product | null;
    productosParaPromocion: Product[];
    loadingProductos: boolean;
    productosTableLoading: boolean;
    promocionProductosStepSubtitle?: string;
    promocionProductosEmptyHint?: string;
    asyncUi: CuponTableAsyncUi;
    cuponToUpdateEstado: CuponView | null;
    selectedCupon: CuponView | null;
    onCloseAllModals: () => void;
    onSelectTipoCupon: (tipo: TipoCupon) => void;
    onBackFromPromoTipoToStep1: () => void;
    onSelectPromocionSubtipo: (subtipo: PromocionSubtipo) => void;
    onBackFromProductosToPromoTipo: () => void;
    onSelectProducto: (producto: Product) => void;
    onBackToStep2: () => void;
    onSubmitPromocion: (data: CreateCuponPromocionFormData) => Promise<void>;
    onBackToStep1: () => void;
    onSubmitPuntos: (data: CreateCuponPuntosFormData) => Promise<void>;
    onCloseUpdateEstadoModal: () => void;
    onConfirmUpdateEstado: (nuevoEstado: number) => Promise<void>;
    onCloseDeleteDialog: () => void;
    onConfirmDelete: () => Promise<void>;
    planUpgradePrompt: PlanUpgradeRequiredPrompt | null;
    onClosePlanUpgradeDialog: () => void;
}

export const CuponTableModals: React.FC<CuponTableModalsProps> = ({
    currentModal,
    promocionSubtipo,
    selectedProducto,
    productosParaPromocion,
    loadingProductos,
    productosTableLoading,
    promocionProductosStepSubtitle,
    promocionProductosEmptyHint,
    asyncUi,
    cuponToUpdateEstado,
    selectedCupon,
    onCloseAllModals,
    onSelectTipoCupon,
    onBackFromPromoTipoToStep1,
    onSelectPromocionSubtipo,
    onBackFromProductosToPromoTipo,
    onSelectProducto,
    onBackToStep2,
    onSubmitPromocion,
    onBackToStep1,
    onSubmitPuntos,
    onCloseUpdateEstadoModal,
    onConfirmUpdateEstado,
    onCloseDeleteDialog,
    onConfirmDelete,
    planUpgradePrompt,
    onClosePlanUpgradeDialog,
}) => {
    return (
        <>
            <CuponModalStep1
                isOpen={currentModal === 'step1'}
                onClose={onCloseAllModals}
                onSelectTipo={onSelectTipoCupon}
            />

            <CuponModalStep2PromocionTipo
                isOpen={currentModal === 'step2-promo-tipo'}
                onClose={onCloseAllModals}
                onBack={onBackFromPromoTipoToStep1}
                onSelectSubtipo={onSelectPromocionSubtipo}
            />

            <CuponModalStep2Productos
                isOpen={currentModal === 'step2-productos'}
                onClose={onCloseAllModals}
                onBack={onBackFromProductosToPromoTipo}
                onNext={onSelectProducto}
                productos={productosParaPromocion}
                isLoading={loadingProductos || productosTableLoading}
                stepBadge="PASO 3"
                stepSubtitle={promocionProductosStepSubtitle}
                emptyListHint={promocionProductosEmptyHint}
            />

            <CuponModalStep3Promocion
                isOpen={currentModal === 'step3-promocion'}
                onClose={onCloseAllModals}
                onBack={onBackToStep2}
                onSubmit={onSubmitPromocion}
                productoSeleccionado={selectedProducto}
                promocionSubtipo={promocionSubtipo}
                isLoading={asyncUi.creating}
                stepBadge="PASO 4"
            />

            <CuponModalStep2Puntos
                isOpen={currentModal === 'step2-puntos'}
                onClose={onCloseAllModals}
                onBack={onBackToStep1}
                onSubmit={onSubmitPuntos}
                isLoading={asyncUi.creating}
            />

            <UpdateEstadoCuponModal
                isOpen={asyncUi.updateEstadoOpen}
                onClose={onCloseUpdateEstadoModal}
                onConfirm={onConfirmUpdateEstado}
                cupon={cuponToUpdateEstado}
                isLoading={asyncUi.updatingEstado}
            />

            <ConfirmDialog
                isOpen={asyncUi.deleteDialogOpen}
                onClose={onCloseDeleteDialog}
                onConfirm={onConfirmDelete}
                title="Eliminar cupón"
                message={
                    selectedCupon
                        ? `¿Estás seguro de que deseas eliminar el cupón "${selectedCupon.codigo_publico}"? Esta acción no se puede deshacer.`
                        : '¿Estás seguro de que deseas eliminar este cupón?'
                }
                confirmText="Eliminar"
                cancelText="Cancelar"
                variant="danger"
            />

            <PlanUpgradeRequiredDialog
                isOpen={planUpgradePrompt != null}
                onClose={onClosePlanUpgradeDialog}
                title={planUpgradePrompt?.title ?? ''}
                message={planUpgradePrompt?.message ?? ''}
            />
        </>
    );
};
