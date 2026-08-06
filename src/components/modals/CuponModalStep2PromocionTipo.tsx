"use client";

import React from 'react';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { useAdjustOnOpen } from '@/hooks/useAdjustOnOpen';
import { Percent, Gift, ArrowLeft } from 'lucide-react';
import { PromocionSubtipo } from '@/types/codigos';
import {
    FlowChoiceCard,
    FlowModalBody,
    FlowModalFooter,
    FlowModalHeader,
    FlowModalShell,
} from '@/components/modals/FlowModalShell';
import { panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';

export interface CuponModalStep2PromocionTipoProps {
    isOpen: boolean;
    onClose: () => void;
    onBack: () => void;
    onSelectSubtipo: (subtipo: PromocionSubtipo) => void;
}

export const CuponModalStep2PromocionTipo: React.FC<CuponModalStep2PromocionTipoProps> = ({
    isOpen,
    onClose,
    onBack,
    onSelectSubtipo,
}) => {
    const { isMounted, isClosing: hookIsClosing } = useAnimatedModal(isOpen, onClose);
    const [isClosing, setIsClosing] = useAdjustOnOpen(isOpen);
    const effectiveIsClosing = isClosing || hookIsClosing;

    const choose = (subtipo: PromocionSubtipo) => {
        setIsClosing(true);
        onSelectSubtipo(subtipo);
    };

    if (!isOpen && !isMounted) return null;

    return (
        <FlowModalShell
            isMounted={isMounted}
            isClosing={effectiveIsClosing}
            onClose={onClose}
            label="Tipo de promoción"
            zClass="z-[9999]"
            size="content"
        >
            <FlowModalHeader
                step="PASO 2"
                title="Tipo de promoción"
                subtitle="Elegí si aplica a productos regalo (cumpleaños) o al resto con descuento"
                icon={<Percent className="size-4" strokeWidth={2} aria-hidden />}
                accent="reward"
                onClose={onClose}
            />

            <FlowModalBody>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3">
                    <FlowChoiceCard
                        tone="reward"
                        icon={<Gift className="size-5" aria-hidden />}
                        title="Cumpleaños / regalo"
                        description="Solo productos tipo regalo para cupones de cumpleaños"
                        hint="En el siguiente paso verás únicamente productos regalo"
                        onClick={() => choose('cumpleanos')}
                    />
                    <FlowChoiceCard
                        tone="brand"
                        icon={<Percent className="size-5" aria-hidden />}
                        title="Descuento"
                        description="Promociones sobre productos que no son solo regalo"
                        hint="Se excluyen los productos solo regalo; el resto puede elegirse"
                        onClick={() => choose('descuento')}
                    />
                </div>
            </FlowModalBody>

            <FlowModalFooter>
                <button
                    type="button"
                    onClick={onBack}
                    className={cn(panelToolbarBtnClass('quiet'), 'gap-1.5')}
                >
                    <ArrowLeft className="size-4" aria-hidden />
                    Volver al tipo de cupón
                </button>
            </FlowModalFooter>
        </FlowModalShell>
    );
};
