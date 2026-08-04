"use client";
import { useEffect, useRef, useState } from 'react';
import { useCanjes } from '@/hooks/useCanjes';
import { useModalStore } from '@/stores/useModalStore';
import Button from '@/components/ui/buttons/Button';
import Input from '@/components/ui/inputs/Input';
import { useAnimatedModal } from "@/hooks/useAnimatedModal";
import ModalShell from '@/components/modals/ModalShell';
import { X, Gift, CheckCircle, AlertCircle, Award } from 'lucide-react';
import type { CanjeResponse } from '@/types/canje';

interface CanjeSuccessResponse {
    mensaje: string;
    puntos_asignados: number;
    sucursal: string;
}

const CLOSE_ANIMATION_MS = 300;

const CuponPuntosModal = () => {
    const [codigo, setCodigo] = useState('');
    const [showSuccess, setShowSuccess] = useState(false);
    const [successData, setSuccessData] = useState<CanjeSuccessResponse | null>(null);
    const [errorMessage, setErrorMessage] = useState('');

    // Usar el store para controlar el modal
    const isModalOpen = useModalStore((state) => state.modalType === "cupon-puntos");
    const closeModal = useModalStore((state) => state.closeModal);

    const closeTimeoutRef = useRef<number | null>(null);

    const { isMounted, isClosing, handleClose } = useAnimatedModal(
        isModalOpen,
        closeModal,
        CLOSE_ANIMATION_MS
    );

    const resetModalState = () => {
        setCodigo('');
        setErrorMessage('');
        setShowSuccess(false);
        setSuccessData(null);
    };

    useEffect(() => {
        if (isModalOpen && closeTimeoutRef.current) {
            window.clearTimeout(closeTimeoutRef.current);
            closeTimeoutRef.current = null;
        }

        return () => {
            const pendingClose = closeTimeoutRef.current;
            if (pendingClose != null) {
                window.clearTimeout(pendingClose);
            }
        };
    }, [isModalOpen]);

    const onCloseModal = () => {
        handleClose();
        if (closeTimeoutRef.current) {
            window.clearTimeout(closeTimeoutRef.current);
        }
        closeTimeoutRef.current = window.setTimeout(() => {
            resetModalState();
            closeTimeoutRef.current = null;
        }, CLOSE_ANIMATION_MS + 20);
    };

    const { canjearCodigoPuntos, isCanjeandoPuntos } = useCanjes({
        enabled: true,
        tipoVista: 'cliente'
    });

    const handleSubmit = async (e?: React.FormEvent | React.KeyboardEvent) => {
        e?.preventDefault();

        if (!codigo.trim()) {
            setErrorMessage('Por favor ingresa el código del cupón');
            return;
        }

        try {
            const response = await canjearCodigoPuntos({
                cod_pun_publico: codigo.trim()
            }) as CanjeResponse;

            setSuccessData((response.data as CanjeSuccessResponse | undefined) ?? null);
            setShowSuccess(true);
            setErrorMessage('');
        } catch (error: unknown) {
            const err = error as { detail?: string; message?: string };
            const errorMsg = err.detail || err.message || 'Error al canjear el cupón';
            setErrorMessage(errorMsg);
            setShowSuccess(false);
        }
    };

    if (!isModalOpen && !isMounted) return null;

    return (
        <ModalShell
            isMounted={isMounted}
            isClosing={isClosing}
            handleClose={onCloseModal}
            size="md"
            label="Ingresar código de puntos"
        >
                <button
                    type="button"
                    className="absolute top-2 right-2 sm:top-3 sm:right-3 p-1.5 text-gray-500 hover:text-gray-700 hover:scale-110 transition-transform active:scale-90 rounded-full"
                    onClick={onCloseModal}
                    aria-label="Cerrar"
                >
                    <X size={22} className="sm:w-6 sm:h-6 hover:rotate-90 transition-transform duration-200" />
                </button>

                <div className="mx-auto flex w-full flex-col items-center gap-4 sm:gap-5">
                    <div className="text-center">
                        <div className="flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 bg-violet-100 rounded-full mx-auto mb-3 sm:mb-4">
                            <Gift className="text-violet-600 w-6 h-6 sm:w-7 sm:h-7" />
                        </div>
                        <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-1.5 sm:mb-2">
                            Canjear código de puntos
                        </h2>
                        <p className="text-sm sm:text-base text-gray-600">
                            Ingresa tu código para sumar puntos a tu tarjeta
                        </p>
                        {/* {
                            !showSuccess &&
                            <p className="text-red-400 text-sm">
                                Recordá adherirte al comercio en la sección{" "}
                                <Link
                                    href="/explorar"
                                    onClick={handleCloseModal} // cerramos el modal al clickear
                                    className={`${pathname === "/explorar" ? "underline underline-offset-2" : ""
                                        } text-red-600 hover:underline font-semibold`}
                                >
                                    Explorar
                                </Link>{" "}
                                para poder canjear el código
                            </p>
                        } */}
                    </div>

                    {/* Formulario */}
                    {!showSuccess ? (
                        <div className="w-full space-y-3 sm:space-y-4">
                            <Input
                                label="Código"
                                placeholder="Ej: ABC123XYZ"
                                value={codigo}
                                onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                                error={errorMessage && !codigo.trim() ? 'Campo requerido' : ''}
                                disabled={isCanjeandoPuntos}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleSubmit(e);
                                    }
                                }}
                            />

                            {/* Error general */}
                            {errorMessage && (
                                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                                    <AlertCircle className="text-red-500 shrink-0" size={20} />
                                    <p className="text-red-700 text-sm">{errorMessage}</p>
                                </div>
                            )}

                            {/* Botones */}
                            <div className="flex w-full flex-row gap-2 sm:gap-3 pt-2 sm:pt-4">
                                <Button
                                    variant="secondary"
                                    onClick={onCloseModal}
                                    className="flex-1 min-h-[44px]"
                                    disabled={isCanjeandoPuntos}
                                >
                                    Cancelar
                                </Button>
                                <Button
                                    variant="primary"
                                    onClick={handleSubmit}
                                    className="flex-1 min-h-[44px]"
                                    disabled={isCanjeandoPuntos || !codigo.trim()}
                                >
                                    {isCanjeandoPuntos ? 'Canjeando...' : 'Canjear cupón'}
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-3 sm:py-5">
                            <div className="flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 bg-green-100 rounded-full mx-auto mb-3 sm:mb-4">
                                <CheckCircle className="text-green-600 w-7 h-7 sm:w-8 sm:h-8" />
                            </div>
                            <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-1.5 sm:mb-2">
                                ¡Cupón canjeado exitosamente!
                            </h3>
                            <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">
                                {successData?.mensaje || 'Puntos agregados a tu tarjeta'}
                            </p>

                            {/* Detalles del canje */}
                            <div className="space-y-2 sm:space-y-3 text-left">
                                {successData?.puntos_asignados && (
                                    <div className="flex items-center justify-center gap-2 p-2.5 sm:p-3 bg-green-50 border border-green-200 rounded-lg">
                                        <Award className="text-green-600 w-5 h-5 shrink-0" />
                                        <span className="text-green-700 font-bold text-base sm:text-lg">
                                            +{successData.puntos_asignados} puntos
                                        </span>
                                    </div>
                                )}
                                {successData?.sucursal && (
                                    <div className="p-2.5 sm:p-3 bg-[var(--violet-50)] border border-[var(--violet-200)] rounded-lg">
                                        <p className="text-[var(--violet)] text-xs sm:text-sm break-words">
                                            <span className="font-medium">Sucursal:</span> {successData.sucursal}
                                        </p>
                                    </div>
                                )}
                                <div className="p-2.5 sm:p-3 bg-gray-50 border border-gray-200 rounded-lg">
                                    <p className="text-gray-700 text-xs sm:text-sm break-all">
                                        <span className="font-medium">Código:</span> {codigo}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
        </ModalShell>
    );
};

export default CuponPuntosModal;