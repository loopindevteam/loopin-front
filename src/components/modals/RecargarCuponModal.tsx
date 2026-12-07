"use client";
import React, { useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Calendar, Hash, RefreshCw } from 'lucide-react';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { useAdjustOnOpen } from '@/hooks/useAdjustOnOpen';
import { useOpenSession } from '@/hooks/useOpenSession';
import { CuponView } from '@/types/codigos';
import { logger } from '@/utils/logger';
import Input from '@/components/ui/inputs/Input';
import SpinnerLoader from '@/components/ui/SpinerLoader';
import {
    FlowModalBody,
    FlowModalFooter,
    FlowModalHeader,
    FlowModalShell,
} from '@/components/modals/FlowModalShell';
import { panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';
import { applyServerErrors } from '@/lib/forms/applyServerErrors';
import { RECARGA_SERVER_FIELDS } from '@/lib/business/promotions/couponServerFields';

const recargaSchema = z.object({
    usos_a_agregar: z
        .number({ invalid_type_error: 'Ingresá una cantidad válida' })
        .int('Debe ser un número entero')
        .positive('Debe ser mayor que cero')
        .max(100000, 'Máximo 100.000 usos'),
    fecha_expiracion: z
        .string()
        .optional()
        .refine((date) => {
            if (!date) return true;
            const parsed = new Date(date);
            return !Number.isNaN(parsed.getTime()) && parsed > new Date();
        }, 'La fecha debe ser futura'),
});

type FormData = z.infer<typeof recargaSchema>;

export interface RecargarCuponPayload {
    usos_a_agregar: number;
    fecha_expiracion?: string;
}

export interface RecargarCuponModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (data: RecargarCuponPayload) => Promise<void>;
    cupon: CuponView | null;
    isLoading?: boolean;
}

const DEFAULT_VALUES: FormData = {
    usos_a_agregar: 10,
    fecha_expiracion: '',
};

export const RecargarCuponModal: React.FC<RecargarCuponModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    cupon,
    isLoading = false,
}) => {
    const { isMounted, isClosing: hookIsClosing } = useAnimatedModal(isOpen, onClose);
    const openSession = useOpenSession(isOpen);
    const [isClosing] = useAdjustOnOpen(isOpen);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
        setError,
    } = useForm<FormData>({
        resolver: zodResolver(recargaSchema),
        defaultValues: DEFAULT_VALUES,
    });

    const prevOpenSessionRef = useRef(openSession);
    if (openSession !== prevOpenSessionRef.current) {
        prevOpenSessionRef.current = openSession;
        reset(DEFAULT_VALUES);
    }

    const effectiveIsClosing = isClosing || hookIsClosing;
    const busy = isSubmitting || isLoading;

    const handleFormSubmit = async (data: FormData) => {
        try {
            const payload: RecargarCuponPayload = {
                usos_a_agregar: data.usos_a_agregar,
                ...(data.fecha_expiracion ? { fecha_expiracion: data.fecha_expiracion } : {}),
            };
            await onConfirm(payload);
            reset(DEFAULT_VALUES);
            onClose();
        } catch (error) {
            logger.error('Error al recargar cupón', error, { category: 'api' });
            // El flujo no muestra toast si el error es de un campo: se marca acá.
            applyServerErrors(error, setError, RECARGA_SERVER_FIELDS);
        }
    };

    if (!isOpen && !isMounted) return null;

    return (
        <FlowModalShell
            isMounted={isMounted}
            isClosing={effectiveIsClosing}
            onClose={onClose}
            label="Recargar cupón"
            closeOnEscape={!busy}
            zClass="z-[9999]"
            size="content"
        >
            <FlowModalHeader
                title="Recargar cupón"
                subtitle={cupon ? `Código ${cupon.codigo_publico}` : undefined}
                icon={<RefreshCw className="size-4" strokeWidth={2} aria-hidden />}
                accent="success"
                onClose={onClose}
                closeDisabled={busy}
            />

            <FlowModalBody>
                {cupon ? (
                    <form
                        id="recargar-cupon-form"
                        onSubmit={handleSubmit(handleFormSubmit)}
                        className="space-y-4"
                    >
                        <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] p-4 text-sm">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <span className="text-xs text-[var(--lp-color-text-secondary)]">Usos máximos actuales</span>
                                    <p className="font-semibold text-[var(--lp-color-text)]">{cupon.uso_maximo}</p>
                                </div>
                                <div>
                                    <span className="text-xs text-[var(--lp-color-text-secondary)]">Expira</span>
                                    <p className="font-semibold text-[var(--lp-color-text)]">
                                        {new Date(cupon.fecha_expiracion).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="w-full min-w-0 [&>div]:w-full">
                            <Input
                                label="Usos a agregar *"
                                variant="desktop"
                                compact
                                type="number"
                                min="1"
                                {...register('usos_a_agregar', { valueAsNumber: true })}
                                error={errors.usos_a_agregar?.message}
                                placeholder="20"
                                icon={<Hash size={16} />}
                            />
                            <p className="cupon-modal-hint-muted mt-1.5">
                                Se suman al stock restante y a la capacidad total del cupón.
                            </p>
                        </div>

                        <div className="cupon-modal-datetime w-full min-w-0 [&>div]:w-full">
                            <Input
                                label="Nueva fecha de expiración (opcional)"
                                variant="desktop"
                                compact
                                type="datetime-local"
                                {...register('fecha_expiracion')}
                                error={errors.fecha_expiracion?.message}
                                icon={<Calendar size={16} />}
                            />
                            <p className="cupon-modal-hint-muted mt-1.5">
                                Dejá vacío para conservar la fecha actual. Si la completás, debe ser futura
                                (cambiar la fecha crea una versión histórica nueva; solo sumar usos no).
                            </p>
                        </div>
                    </form>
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
                    <button
                        type="submit"
                        form="recargar-cupon-form"
                        disabled={busy}
                        className={cn(panelToolbarBtnClass('primary'), 'gap-1.5')}
                    >
                        {busy ? (
                            <>
                                <SpinnerLoader size="h-4 w-4" color="text-white" />
                                Recargando...
                            </>
                        ) : (
                            <>
                                <RefreshCw className="size-4" aria-hidden />
                                Recargar cupón
                            </>
                        )}
                    </button>
                </FlowModalFooter>
            ) : null}
        </FlowModalShell>
    );
};
