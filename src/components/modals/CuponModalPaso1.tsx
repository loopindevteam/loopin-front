"use client";
import React from 'react';
import { useAdjustOnOpen } from '@/hooks/useAdjustOnOpen';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { Percent, Star, Tag } from 'lucide-react';
import { TipoCupon } from '@/types/codigos';
import {
    FlowChoiceCard,
    FlowInfoCallout,
    FlowModalBody,
    FlowModalHeader,
    FlowModalShell,
} from '@/components/modals/FlowModalShell';

export interface CuponModalStep1Props {
    isOpen: boolean;
    onClose: () => void;
    onSelectTipo: (tipo: TipoCupon) => void;
}

export const CuponModalStep1: React.FC<CuponModalStep1Props> = ({
    isOpen,
    onClose,
    onSelectTipo,
}) => {
    const { isMounted, isClosing: hookIsClosing } = useAnimatedModal(isOpen, onClose);
    const [isClosing, setIsClosing] = useAdjustOnOpen(isOpen);
    const effectiveIsClosing = isClosing || hookIsClosing;

    const handleCloseModal = (type: TipoCupon) => {
        setIsClosing(true);
        onSelectTipo(type);
    };

    if (!isOpen && !isMounted) return null;

    return (
        <FlowModalShell
            isMounted={isMounted}
            isClosing={effectiveIsClosing}
            onClose={onClose}
            label="Tipo de cupón"
            zClass="z-[9999]"
            size="content"
        >
            <FlowModalHeader
                step="PASO 1"
                title="Tipo de cupón"
                subtitle="Seleccioná el tipo de cupón que deseas crear"
                icon={<Tag className="size-4" strokeWidth={2} aria-hidden />}
                accent="brand"
                onClose={onClose}
            />

            <FlowModalBody className="flex flex-col gap-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3">
                    <FlowChoiceCard
                        tone="reward"
                        icon={<Percent className="size-5" aria-hidden />}
                        title="Código promoción"
                        description="Descuentos sobre productos específicos"
                        hint="Ejemplo: 20% de descuento en hamburguesas"
                        onClick={() => handleCloseModal('promocion')}
                    />
                    <FlowChoiceCard
                        tone="success"
                        icon={<Star className="size-5" aria-hidden />}
                        title="Código puntos"
                        description="Puntos directos para la tarjeta del cliente"
                        hint="Ejemplo: 1500 puntos hasta las 15:00"
                        onClick={() => handleCloseModal('puntos')}
                    />
                </div>

                <FlowInfoCallout title="Diferencias principales" tone="brand">
                    <ul className="space-y-1 text-xs">
                        <li>
                            <strong className="text-[var(--lp-color-text)]">Promoción:</strong>{' '}
                            requiere asociar un producto y definir descuento
                        </li>
                        <li>
                            <strong className="text-[var(--lp-color-text)]">Puntos:</strong> el
                            cliente canjea el código para sumar puntos
                        </li>
                    </ul>
                </FlowInfoCallout>
            </FlowModalBody>
        </FlowModalShell>
    );
};
