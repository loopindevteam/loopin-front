"use client";
import React, { useMemo, useRef, useState } from 'react';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { useModalA11y } from '@/hooks/useModalA11y';
import { useAdjustOnOpen } from '@/hooks/useAdjustOnOpen';
import { useOpenSession } from '@/hooks/useOpenSession';
import {
    CircleCheck,
    Pause,
    XCircle,
} from 'lucide-react';
import { CuponView } from '@/types/codigos';
import { logger } from '@/utils/logger';
import { UpdateEstadoCuponModalHeader } from '@/components/modals/update-estado-cupon/UpdateEstadoCuponModalHeader';
import { UpdateEstadoCuponModalContent, type EstadoOption } from '@/components/modals/update-estado-cupon/UpdateEstadoCuponModalContent';
import { UpdateEstadoCuponModalFooter } from '@/components/modals/update-estado-cupon/UpdateEstadoCuponModalFooter';

export interface UpdateEstadoCuponModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (nuevoEstado: number) => Promise<void>;
    cupon: CuponView | null;
    isLoading?: boolean;
}

const ESTADOS_DISPONIBLES: EstadoOption[] = [
    {
        id: 1,
        label: 'Activo',
        Icon: CircleCheck,
        iconClass: 'text-green-600',
        color: 'text-green-700',
        descriptionColor: 'text-green-600',
        bgColor: 'bg-green-50 border-green-200',
        description: 'El cupón está disponible para uso'
    },
    {
        id: 5,
        label: 'Pausado',
        Icon: Pause,
        iconClass: 'text-amber-600',
        color: 'text-yellow-800',
        descriptionColor: 'text-amber-700',
        bgColor: 'bg-amber-50 border-amber-200',
        description: 'El cupón está temporalmente deshabilitado'
    },
    {
        id: 6,
        label: 'Cancelado',
        Icon: XCircle,
        iconClass: 'text-red-600',
        color: 'text-red-700',
        descriptionColor: 'text-red-600',
        bgColor: 'bg-red-50 border-red-200',
        description: 'El cupón ha sido cancelado permanentemente'
    }
];

export const UpdateEstadoCuponModal: React.FC<UpdateEstadoCuponModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    cupon,
    isLoading = false
}) => {
    const { isMounted, isClosing: hookIsClosing } = useAnimatedModal(isOpen, onClose);
    const openSession = useOpenSession(isOpen);
    const [isClosing] = useAdjustOnOpen(isOpen);
    const [selectedEstado, setSelectedEstado] = useState<number | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const prevOpenSessionRef = useRef(openSession);
    if (openSession !== prevOpenSessionRef.current) {
        prevOpenSessionRef.current = openSession;
        setSelectedEstado(null);
        setIsSubmitting(false);
    }

    const effectiveIsClosing = isClosing || hookIsClosing;

    const estadosValidos = useMemo(() => {
        if (!cupon) return [];

        const estadoActual = cupon.estado;

        switch (estadoActual) {
            case 'ACTIVO':
                return ESTADOS_DISPONIBLES.filter(estado => estado.id === 5 || estado.id === 6);
            case 'PAUSADO':
                return ESTADOS_DISPONIBLES.filter(estado => estado.id === 1 || estado.id === 6);
            case 'CANCELADO':
                return [];
            default:
                return [];
        }
    }, [cupon]);

    const estadoActual = useMemo(() => {
        return ESTADOS_DISPONIBLES.find(estado => estado.label.toLocaleLowerCase() === cupon?.estado.toLocaleLowerCase());
    }, [cupon]);

    const handleConfirm = async () => {
        if (!selectedEstado || !cupon) return;

        try {
            setIsSubmitting(true);
            await onConfirm(selectedEstado);
            onClose();
        } catch (error) {
            logger.error('Error updating estado', error, { category: 'api' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const { containerRef } = useModalA11y({
        isOpen: isOpen && isMounted,
        onClose,
        closeOnEscape: !isSubmitting && !isLoading,
    });

    if (!isOpen && !isMounted) return null;

    return (
        <div
            className={`fixed inset-0 z-9999 flex items-center justify-center transition-opacity duration-300 ease-out ${isMounted && !effectiveIsClosing ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
            <button
                type="button"
                aria-label="Cerrar"
                className="absolute inset-0 w-full h-full border-0 p-0 bg-[var(--lp-color-overlay)] cursor-default"
                onClick={onClose}
            />
            <div
                ref={containerRef}
                role="dialog"
                aria-modal="true"
                aria-label="Actualizar estado del cupón"
                tabIndex={-1}
                className={`relative flex max-h-[93dvh] min-h-0 w-[95%] max-w-2xl flex-col overflow-hidden rounded-2xl bg-[var(--violet)] p-4 sm:p-8 text-[var(--white)] shadow-xl transition-all duration-300 ${isMounted && !effectiveIsClosing
                        ? "opacity-100 scale-100 translate-y-0"
                        : "opacity-0 scale-95 translate-y-8"
                    }`}
            >
                <UpdateEstadoCuponModalHeader
                    isMounted={isMounted}
                    effectiveIsClosing={effectiveIsClosing}
                    isSubmitting={isSubmitting}
                    isLoading={isLoading}
                    onClose={onClose}
                />

                <div
                    className={`min-h-0 flex-1 overflow-y-auto px-0.5 pb-1 transition-all duration-500 delay-200 ${isMounted && !effectiveIsClosing
                            ? "opacity-100 translate-y-0"
                            : "opacity-0 -translate-y-4"
                        }`}
                    style={{ maxHeight: 'calc(90vh - 220px)' }}
                >
                    {cupon && (
                        <UpdateEstadoCuponModalContent
                            cupon={cupon}
                            estadoActual={estadoActual}
                            estadosValidos={estadosValidos}
                            selectedEstado={selectedEstado}
                            onSelectEstado={setSelectedEstado}
                        />
                    )}
                </div>

                {cupon && (
                    <UpdateEstadoCuponModalFooter
                        isMounted={isMounted}
                        effectiveIsClosing={effectiveIsClosing}
                        estadosValidosCount={estadosValidos.length}
                        selectedEstado={selectedEstado}
                        isSubmitting={isSubmitting}
                        isLoading={isLoading}
                        onClose={onClose}
                        onConfirm={handleConfirm}
                    />
                )}
            </div>
        </div>
    );
};
