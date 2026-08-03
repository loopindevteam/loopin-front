"use client";
import React, { useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { useModalA11y } from '@/hooks/useModalA11y';
import Button from '@/components/ui/buttons/Button';
import { Coins, ArrowLeft } from 'lucide-react';
import SpinnerLoader from '@/components/ui/SpinerLoader';
import { useAdjustOnOpen } from '@/hooks/useAdjustOnOpen';
import { useOpenSession } from '@/hooks/useOpenSession';
import { logger } from '@/utils/logger';
import { CuponModalPaso2PuntosPreview } from '@/components/modals/cupon-paso2-puntos/CuponModalPaso2PuntosPreview';
import { CuponModalPaso2PuntosForm } from '@/components/modals/cupon-paso2-puntos/CuponModalPaso2PuntosForm';
import { CuponModalPaso2PuntosHeader } from '@/components/modals/cupon-paso2-puntos/CuponModalPaso2PuntosHeader';

const puntosSchema = z.object({
    cod_pun_publico: z
        .string()
        .min(3, 'El código debe tener al menos 3 caracteres')
        .max(20, 'El código no puede exceder 20 caracteres')
        .regex(/^[A-Z0-9]+$/, 'Solo se permiten letras mayúsculas y números'),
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
        .max(100000, 'Máximo 100,000 puntos')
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
    isLoading = false
}) => {
    const { isMounted, isClosing: hookIsClosing } = useAnimatedModal(isOpen, onClose);
    const openSession = useOpenSession(isOpen);
    const [isClosing] = useAdjustOnOpen(isOpen);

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
        watch
    } = useForm<FormData>({
        resolver: zodResolver(puntosSchema),
        defaultValues: {
            cod_pun_publico: '',
            cod_pun_fecha_expiracion: defaultExpiry,
            cod_pun_uso_max: 100,
            cod_pun_cant: 50
        }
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
        const pointsPart = "PUNTOS";
        const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
        const code = `${pointsPart}${randomPart}`.slice(0, 15);

        setValue('cod_pun_publico', code);
    };

    const handleFormSubmit = async (data: FormData) => {
        try {
            const submitData: CreateCuponPuntosFormData = {
                cod_pun_publico: data.cod_pun_publico,
                cod_pun_fecha_expiracion: new Date(data.cod_pun_fecha_expiracion).toISOString(),
                cod_pun_uso_max: data.cod_pun_uso_max,
                cod_pun_cant: data.cod_pun_cant
            };

            await onSubmit(submitData);
            reset();
            onClose();
        } catch (error) {
            logger.error('Error al crear cupón de puntos', error, { category: 'api' });
        }
    };

    const effectiveIsClosing = isClosing || hookIsClosing;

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
                aria-label="Crear cupón de puntos"
                tabIndex={-1}
                className={`relative bg-[var(--violet)] text-[var(--white)] rounded-[var(--lp-radius-lg)] p-4 sm:p-8 w-[95%] max-w-5xl max-h-[93dvh] overflow-hidden shadow-xl transition-all duration-300 ${isMounted && !effectiveIsClosing ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-8"}`}
            >
                <CuponModalPaso2PuntosHeader
                    isMounted={isMounted}
                    effectiveIsClosing={effectiveIsClosing}
                    isSubmitting={isSubmitting}
                    isLoading={isLoading}
                    onClose={onClose}
                />

                <div className="flex-1 overflow-y-auto pr-1" style={{ maxHeight: 'calc(90vh - 250px)' }}>
                    <div className="grid grid-cols-1 lg:grid-cols-2 lg:items-stretch gap-6 mb-4 p-2">
                        <CuponModalPaso2PuntosPreview
                            isMounted={isMounted}
                            effectiveIsClosing={effectiveIsClosing}
                            codigoValue={codigoValue}
                            puntosValue={puntosValue}
                            fechaValue={fechaValue}
                            usosValue={usosValue}
                        />

                        <CuponModalPaso2PuntosForm
                            isMounted={isMounted}
                            effectiveIsClosing={effectiveIsClosing}
                            register={register}
                            errors={errors}
                            setValue={setValue}
                            isSubmitting={isSubmitting}
                            onGenerateCode={generateCode}
                            onSubmit={handleSubmit(handleFormSubmit)}
                        />
                    </div>
                </div>

                <div className={`flex justify-between items-center pt-6 border-t border-[var(--violet-200)] transition-all duration-500 delay-500 ${isMounted && !effectiveIsClosing ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>
                    <Button
                        variant="modalQuiet"
                        onClick={onBack}
                        disabled={isSubmitting || isLoading}
                        className="flex items-center"
                    >
                        <ArrowLeft size={16} className="mr-2" />
                        Volver
                    </Button>

                    <div className="flex items-center gap-3">
                        <Button
                            variant="modalQuiet"
                            onClick={onClose}
                            disabled={isSubmitting || isLoading}
                        >
                            Cancelar
                        </Button>

                        <Button
                            onClick={handleSubmit(handleFormSubmit)}
                            disabled={isSubmitting || isLoading}
                            className="flex items-center"
                            variant='light'
                        >
                            {isSubmitting || isLoading ? (
                                <div className="flex items-center gap-2">
                                    <SpinnerLoader />
                                    Creando cupón...
                                </div>
                            ) : (
                                <>
                                    <Coins size={16} className="mr-2" />
                                    Crear cupón
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};
