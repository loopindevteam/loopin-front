"use client";
import React, { useMemo, useRef, useState } from 'react';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { useAdjustOnOpen } from '@/hooks/useAdjustOnOpen';
import { useOpenSession } from '@/hooks/useOpenSession';
import { CircleCheck, Pause, XCircle, Settings, ArrowLeft } from 'lucide-react';
import { CuponView } from '@/types/codigos';
import { logger } from '@/utils/logger';
import {
    UpdateEstadoCuponModalContent,
    type EstadoOption,
} from '@/components/modals/update-estado-cupon/UpdateEstadoCuponModalContent';
import {
    FlowModalBody,
    FlowModalFooter,
    FlowModalHeader,
    FlowModalShell,
} from '@/components/modals/FlowModalShell';
import { panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';
import SpinnerLoader from '@/components/ui/SpinerLoader';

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
        description: 'El cupón está disponible para uso',
    },
    {
        id: 5,
        label: 'Pausado',
        Icon: Pause,
        iconClass: 'text-amber-600',
        color: 'text-yellow-800',
        descriptionColor: 'text-amber-700',
        bgColor: 'bg-amber-50 border-amber-200',
        description: 'El cupón está temporalmente deshabilitado',
    },
    {
        id: 6,
        label: 'Cancelado',
        Icon: XCircle,
        iconClass: 'text-red-600',
        color: 'text-red-700',
        descriptionColor: 'text-red-600',
        bgColor: 'bg-red-50 border-red-200',
        description: 'El cupón ha sido cancelado permanentemente',
    },
];

export const UpdateEstadoCuponModal: React.FC<UpdateEstadoCuponModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    cupon,
    isLoading = false,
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
                return ESTADOS_DISPONIBLES.filter((estado) => estado.id === 5 || estado.id === 6);
            case 'PAUSADO':
                return ESTADOS_DISPONIBLES.filter((estado) => estado.id === 1 || estado.id === 6);
            case 'CANCELADO':
                return [];
            default:
                return [];
        }
    }, [cupon]);

    const estadoActual = useMemo(() => {
        return ESTADOS_DISPONIBLES.find(
            (estado) => estado.label.toLocaleLowerCase() === cupon?.estado.toLocaleLowerCase()
        );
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

    const busy = isSubmitting || isLoading;

    if (!isOpen && !isMounted) return null;

    return (
        <FlowModalShell
            isMounted={isMounted}
            isClosing={effectiveIsClosing}
            onClose={onClose}
            label="Actualizar estado del cupón"
            closeOnEscape={!busy}
            zClass="z-[9999]"
        >
            <FlowModalHeader
                step="Estado"
                title="Cambiar estado"
                subtitle="Actualizar el estado del cupón"
                icon={<Settings className="size-4" strokeWidth={2} aria-hidden />}
                accent="brand"
                onClose={onClose}
                closeDisabled={busy}
            />

            <FlowModalBody>
                {cupon ? (
                    <UpdateEstadoCuponModalContent
                        cupon={cupon}
                        estadoActual={estadoActual}
                        estadosValidos={estadosValidos}
                        selectedEstado={selectedEstado}
                        onSelectEstado={setSelectedEstado}
                    />
                ) : null}
            </FlowModalBody>

            {cupon ? (
                <FlowModalFooter>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={busy}
                        className={cn(panelToolbarBtnClass('quiet'), 'gap-1.5')}
                    >
                        <ArrowLeft className="size-4 shrink-0" aria-hidden />
                        Cancelar
                    </button>
                    {estadosValidos.length > 0 ? (
                        <button
                            type="button"
                            onClick={() => void handleConfirm()}
                            disabled={!selectedEstado || busy}
                            className={cn(panelToolbarBtnClass('primary'), 'gap-1.5')}
                        >
                            {busy ? (
                                <>
                                    <SpinnerLoader size="h-4 w-4" color="text-white" />
                                    Actualizando...
                                </>
                            ) : (
                                <>
                                    <Settings className="size-4 shrink-0" aria-hidden />
                                    Actualizar estado
                                </>
                            )}
                        </button>
                    ) : null}
                </FlowModalFooter>
            ) : null}
        </FlowModalShell>
    );
};
