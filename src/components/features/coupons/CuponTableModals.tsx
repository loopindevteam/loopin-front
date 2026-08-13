"use client";

import React from 'react';
import { ConfirmDialog } from '@/components/modals/ConfirmDialog';
import { CuponModalStep1 } from '@/components/modals/CuponModalPaso1';
import { CuponModalStep2Productos } from '@/components/modals/CuponModalStep2Productos';
import { CuponModalStep3Promocion, CreateCuponPromocionFormData } from '@/components/modals/CuponModalStep3Promocion';
import { CreateCuponPuntosFormData, CuponModalStep2Puntos } from '@/components/modals/CuponModalPaso2Puntos';
import { UpdateEstadoCuponModal } from '@/components/modals/UpdateEstadoCuponModal';
import { EditarCuponPromocionModal } from '@/components/modals/EditarCuponPromocionModal';
import { RecargarCuponModal, type RecargarCuponPayload } from '@/components/modals/RecargarCuponModal';
import { PlanUpgradeRequiredDialog } from '@/components/business/plan';
import type { PlanUpgradeRequiredPrompt } from '@/lib/business/plan';
import { CuponView, TipoCupon, type PatchCodigoPromocionRequest } from '@/types/codigos';
import { Product } from '@/types/product';

export type CuponModalState =
    | 'none'
    | 'step1'
    | 'step2-productos'
    | 'step3-promocion'
    | 'step2-puntos';

export type CuponTableAsyncUi = {
    creating: boolean;
    updateEstadoOpen: boolean;
    updatingEstado: boolean;
    editOpen: boolean;
    updating: boolean;
    deleteDialogOpen: boolean;
    recargarOpen: boolean;
    recargando: boolean;
};

interface CuponTableModalsProps {
    currentModal: CuponModalState;
    selectedProducto: Product | null;
    productosParaPromocion: Product[];
    loadingProductos: boolean;
    productosTableLoading: boolean;
    promocionProductosStepSubtitle?: string;
    promocionProductosEmptyHint?: string;
    asyncUi: CuponTableAsyncUi;
    cuponToUpdateEstado: CuponView | null;
    cuponToEdit: CuponView | null;
    cuponToRecargar: CuponView | null;
    selectedCupon: CuponView | null;
    /** Productos de la sucursal para resolver nombre legible al editar promo. */
    productosCatalogo?: Product[];
    onCloseAllModals: () => void;
    onSelectTipoCupon: (tipo: TipoCupon) => void;
    onBackFromProductosToStep1: () => void;
    onSelectProducto: (producto: Product) => void;
    onBackToStep2: () => void;
    onSubmitPromocion: (data: CreateCuponPromocionFormData) => Promise<void>;
    onBackToStep1: () => void;
    onSubmitPuntos: (data: CreateCuponPuntosFormData) => Promise<void>;
    onCloseUpdateEstadoModal: () => void;
    onConfirmUpdateEstado: (nuevoEstado: number) => Promise<void>;
    onCloseEditModal: () => void;
    onConfirmEdit: (data: PatchCodigoPromocionRequest) => Promise<void>;
    onCloseRecargarModal: () => void;
    onConfirmRecargar: (data: RecargarCuponPayload) => Promise<void>;
    onCloseDeleteDialog: () => void;
    onConfirmDelete: () => Promise<void>;
    planUpgradePrompt: PlanUpgradeRequiredPrompt | null;
    onClosePlanUpgradeDialog: () => void;
}

export const CuponTableModals: React.FC<CuponTableModalsProps> = ({
    currentModal,
    selectedProducto,
    productosParaPromocion,
    loadingProductos,
    productosTableLoading,
    promocionProductosStepSubtitle,
    promocionProductosEmptyHint,
    asyncUi,
    cuponToUpdateEstado,
    cuponToEdit,
    cuponToRecargar,
    selectedCupon,
    productosCatalogo = [],
    onCloseAllModals,
    onSelectTipoCupon,
    onBackFromProductosToStep1,
    onSelectProducto,
    onBackToStep2,
    onSubmitPromocion,
    onBackToStep1,
    onSubmitPuntos,
    onCloseUpdateEstadoModal,
    onConfirmUpdateEstado,
    onCloseEditModal,
    onConfirmEdit,
    onCloseRecargarModal,
    onConfirmRecargar,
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

            <CuponModalStep2Productos
                isOpen={currentModal === 'step2-productos'}
                onClose={onCloseAllModals}
                onBack={onBackFromProductosToStep1}
                onNext={onSelectProducto}
                productos={productosParaPromocion}
                isLoading={loadingProductos || productosTableLoading}
                stepBadge="PASO 2"
                stepSubtitle={promocionProductosStepSubtitle}
                emptyListHint={promocionProductosEmptyHint}
            />

            <CuponModalStep3Promocion
                isOpen={currentModal === 'step3-promocion'}
                onClose={onCloseAllModals}
                onBack={onBackToStep2}
                onSubmit={onSubmitPromocion}
                productoSeleccionado={selectedProducto}
                isLoading={asyncUi.creating}
                stepBadge="PASO 3"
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

            <EditarCuponPromocionModal
                isOpen={asyncUi.editOpen}
                onClose={onCloseEditModal}
                onConfirm={onConfirmEdit}
                cupon={cuponToEdit}
                productos={productosCatalogo}
                isLoading={asyncUi.updating}
            />

            <RecargarCuponModal
                isOpen={asyncUi.recargarOpen}
                onClose={onCloseRecargarModal}
                onConfirm={onConfirmRecargar}
                cupon={cuponToRecargar}
                isLoading={asyncUi.recargando}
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
