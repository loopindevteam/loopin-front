"use client";
import React, { useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { Coins, ArrowLeft } from 'lucide-react';
import SpinnerLoader from '@/components/ui/SpinerLoader';
import { useAdjustOnOpen } from '@/hooks/useAdjustOnOpen';
import { useOpenSession } from '@/hooks/useOpenSession';
import { logger } from '@/utils/logger';
import { CuponModalPaso2PuntosPreview } from '@/components/modals/cupon-paso2-puntos/CuponModalPaso2PuntosPreview';
import { CuponModalPaso2PuntosForm } from '@/components/modals/cupon-paso2-puntos/CuponModalPaso2PuntosForm';
import {
    FlowModalBody,
    FlowModalFooter,
    FlowModalHeader,
    FlowModalShell,
} from '@/components/modals/FlowModalShell';
import { panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';
import { useSucEncargadoStore } from '@/stores/useSucEncargado';
import { applyServerErrors } from '@/lib/forms/applyServerErrors';
import { PUNTOS_ALTA_SERVER_FIELDS } from '@/lib/business/promotions/couponServerFields';

const puntosSchema = z.object({
    cod_pun_publico: z
        .string()
        .min(3, 'El nombre debe tener al menos 3 caracteres')
        .max(40, 'El nombre no puede exceder 40 caracteres')
        .regex(
            /^[A-Z0-9]+$/,
            'Solo se permiten letras mayúsculas y números (sin guion)'
        ),
    cod_pun_fecha_expiracion: z
        .string()
        .min(1, 'La fecha de expiración es requerida')
        .refine((date) => {
            const selectedDate = new Date(date);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            return selectedDate > today;
        }, 'La fecha debe ser posterior a hoy'),
    cod_pun_uso_max: z
        .number()
        .min(1, 'Debe permitir al menos 1 uso')
        .max(10000, 'Máximo 10,000 usos'),
    cod_pun_cant: z
        .number()
        .min(1, 'Debe otorgar al menos 1 punto')
        .max(100000, 'Máximo 100,000 puntos'),
});

type FormData = z.infer<typeof puntosSchema>;

export interface CreateCuponPuntosFormData {
    cod_pun_publico: string;
    cod_pun_fecha_expiracion: string;
    cod_pun_uso_max: number;
    cod_pun_cant: number;
}

export interface CuponModalStep2PuntosProps {
    isOpen: boolean;
    onClose: () => void;
    onBack: () => void;
    onSubmit: (data: CreateCuponPuntosFormData) => Promise<void>;
    isLoading?: boolean;
}

export const CuponModalStep2Puntos: React.FC<CuponModalStep2PuntosProps> = ({
    isOpen,
    onClose,
    onBack,
    onSubmit,
    isLoading = false,
}) => {
    const { isMounted, isClosing: hookIsClosing } = useAnimatedModal(isOpen, onClose);
    const openSession = useOpenSession(isOpen);
    const [isClosing] = useAdjustOnOpen(isOpen);
    const suc = useSucEncargadoStore((s) => s.suc);
    const codigoPublicoPrefix = suc?.suc_codigo_publico?.trim() || null;

    const defaultExpiry = (() => {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 30);
        return tomorrow.toISOString().slice(0, 16);
    })();

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
        setValue,
        setError,
        watch,
    } = useForm<FormData>({
        resolver: zodResolver(puntosSchema),
        defaultValues: {
            cod_pun_publico: '',
            cod_pun_fecha_expiracion: defaultExpiry,
            cod_pun_uso_max: 100,
            cod_pun_cant: 50,
        },
    });

    const codigoValue = watch('cod_pun_publico');
    const fechaValue = watch('cod_pun_fecha_expiracion');
    const usosValue = watch('cod_pun_uso_max');
    const puntosValue = watch('cod_pun_cant');

    const prevOpenSessionRef = useRef(openSession);
    if (openSession !== prevOpenSessionRef.current) {
        prevOpenSessionRef.current = openSession;
        reset({
            cod_pun_publico: '',
            cod_pun_fecha_expiracion: defaultExpiry,
            cod_pun_uso_max: 100,
            cod_pun_cant: 50,
        });
    }

    const generateCode = () => {
        const pointsPart = 'PUNTOS';
        const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
        const code = `${pointsPart}${randomPart}`.slice(0, 40);
        setValue('cod_pun_publico', code, { shouldValidate: true });
    };

    const handleFormSubmit = async (data: FormData) => {
        try {
            const submitData: CreateCuponPuntosFormData = {
                cod_pun_publico: data.cod_pun_publico,
                cod_pun_fecha_expiracion: new Date(
                    data.cod_pun_fecha_expiracion
                ).toISOString(),
                cod_pun_uso_max: data.cod_pun_uso_max,
                cod_pun_cant: data.cod_pun_cant,
            };

            await onSubmit(submitData);
            reset();
            onClose();
        } catch (error) {
            logger.error('Error al crear cupón de puntos', error, {
                category: 'api',
            });
            // El flujo no muestra toast si el error es de un campo: se marca acá.
            applyServerErrors(error, setError, PUNTOS_ALTA_SERVER_FIELDS);
        }
    };

    const effectiveIsClosing = isClosing || hookIsClosing;
    const busy = isSubmitting || isLoading;
    const previewCode = codigoPublicoPrefix
        ? `${codigoPublicoPrefix}-${codigoValue.trim() || 'NOMBRE'}`
        : codigoValue.trim() || 'TUCODIGO';

    if (!isOpen && !isMounted) return null;

    return (
        <FlowModalShell
            isMounted={isMounted}
            isClosing={effectiveIsClosing}
            onClose={onClose}
            label="Crear cupón de puntos"
            closeOnEscape={!busy}
            zClass="z-[9999]"
        >
            <FlowModalHeader
                step="PASO 2"
                title="Configurar cupón de puntos"
                icon={<Coins className="size-4" strokeWidth={2} aria-hidden />}
                accent="success"
                onClose={onClose}
                closeDisabled={busy}
            />

            <FlowModalBody className="flex flex-col gap-3 !py-3">
                <CuponModalPaso2PuntosForm
                    isMounted={isMounted}
                    effectiveIsClosing={effectiveIsClosing}
                    register={register}
                    errors={errors}
                    setValue={setValue}
                    isSubmitting={busy}
                    onGenerateCode={generateCode}
                    onSubmit={handleSubmit(handleFormSubmit)}
                    codigoPublicoPrefix={codigoPublicoPrefix}
                />
                <CuponModalPaso2PuntosPreview
                    isMounted={isMounted}
                    effectiveIsClosing={effectiveIsClosing}
                    codigoValue={previewCode}
                    puntosValue={puntosValue}
                    fechaValue={fechaValue}
                    usosValue={usosValue}
                />
            </FlowModalBody>

            <FlowModalFooter>
                <button
                    type="button"
                    onClick={onBack}
                    disabled={busy}
                    className={cn(panelToolbarBtnClass('quiet'), 'gap-1.5')}
                >
                    <ArrowLeft className="size-4" aria-hidden />
                    Volver
                </button>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={busy}
                        className={panelToolbarBtnClass('quiet')}
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={handleSubmit(handleFormSubmit)}
                        disabled={busy || !codigoPublicoPrefix}
                        className={cn(panelToolbarBtnClass('primary'), 'gap-1.5')}
                    >
                        {busy ? (
                            <>
                                <SpinnerLoader size="h-4 w-4" color="text-white" />
                                Creando...
                            </>
                        ) : (
                            <>
                                <Coins className="size-4" aria-hidden />
                                Crear cupón
                            </>
                        )}
                    </button>
                </div>
            </FlowModalFooter>
        </FlowModalShell>
    );
};
