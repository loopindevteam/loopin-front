"use client";



import React from 'react';

import { ConfirmDialog } from '@/components/modals/ConfirmDialog';

import { CanjeModalPaso1 } from '@/components/modals/CanjeModalPaso1';
import type { CanjeValidationFailure } from '@/lib/business/canje/resolveCanjeValidationError';

import { CanjeModalPaso2 } from '@/components/modals/CanjeModalPaso2';

import { CanjeUnificado, ValidarCodigoClienteResponse, ValidarCodigoPromocionResponse } from '@/types/canje';



export type CanjeOverlayUi = {

    validando: boolean;

    paso1Open: boolean;

    paso2Open: boolean;

    deleteDialogOpen: boolean;

    canjeing: boolean;

};



interface CanjeTableOverlaysProps {

    hookError: string | null;

    error: string | null;

    onDismissError: () => void;

    ui: CanjeOverlayUi;

    selectedCanje: CanjeUnificado | null;

    validacionParaPaso2: ValidarCodigoClienteResponse | ValidarCodigoPromocionResponse | null;

    onClosePaso1: () => void;

    onPaso1Submit: (
        data: { codigo: string; dni: string; nroTicket: string }
    ) => Promise<CanjeValidationFailure | void>;

    onClosePaso2: () => void;

    onPaso2Confirmar: () => Promise<void>;

    onCloseDeleteDialog: () => void;

    onConfirmDelete: () => Promise<void>;

}



export const CanjeTableOverlays: React.FC<CanjeTableOverlaysProps> = ({

    hookError,

    error,

    onDismissError,

    ui,

    selectedCanje,

    validacionParaPaso2,

    onClosePaso1,

    onPaso1Submit,

    onClosePaso2,

    onPaso2Confirmar,

    onCloseDeleteDialog,

    onConfirmDelete,

}) => {

    return (

        <>

            {hookError && (

                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">

                    <div className="flex items-center">

                        <svg className="w-5 h-5 text-red-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">

                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />

                        </svg>

                        <span className="text-red-800 text-sm font-medium">Error al cargar canjes:</span>

                    </div>

                    <p className="text-red-700 text-sm mt-1">{hookError}</p>

                </div>

            )}



            {error && (

                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">

                    <div className="flex">

                        <div className="flex-shrink-0">

                            <svg className="h-5 w-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">

                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />

                            </svg>

                        </div>

                        <div className="ml-3">

                            <p className="text-sm text-red-800">{error}</p>

                        </div>

                        <div className="ml-auto pl-3">

                            <button

                                type="button"

                                className="text-red-400 hover:text-red-600"

                                onClick={onDismissError}

                                aria-label="Cerrar mensaje de error"

                            >

                                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">

                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />

                                </svg>

                            </button>

                        </div>

                    </div>

                </div>

            )}



            {ui.validando && (

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">

                    <div className="flex items-center">

                        <svg className="animate-spin h-5 w-5 text-blue-500 mr-2" fill="none" viewBox="0 0 24 24">

                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>

                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>

                        </svg>

                        <span className="text-blue-800 text-sm font-medium">Validando código...</span>

                    </div>

                </div>

            )}



            <CanjeModalPaso1

                isOpen={ui.paso1Open}

                onClose={onClosePaso1}

                onSubmit={onPaso1Submit}

                isLoading={ui.validando}

                error={error}

            />



            <CanjeModalPaso2

                isOpen={ui.paso2Open}

                onClose={onClosePaso2}

                onConfirmar={onPaso2Confirmar}

                validacion={validacionParaPaso2}

                isLoading={ui.canjeing}

                error={error}

            />



            <ConfirmDialog

                isOpen={ui.deleteDialogOpen}

                onClose={onCloseDeleteDialog}

                onConfirm={onConfirmDelete}

                title="Anular canje"

                message={

                    selectedCanje

                        ? `¿Estás seguro de que deseas anular el canje ${selectedCanje.nro_ticket || selectedCanje.codigo_publico}? Esta acción no se puede deshacer.`

                        : '¿Estás seguro de que deseas anular este canje?'

                }

                confirmText="Anular"

                cancelText="Cancelar"

                variant="danger"

            />

        </>

    );

};

