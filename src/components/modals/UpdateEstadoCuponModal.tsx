"use client";
import React, { useState, useMemo } from 'react';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import Button from '../../components/ui/buttons/Button';
import {
    AlertTriangle,
    Settings,
    Package,
    Percent,
    Coins,
    CircleCheck,
    Pause,
    XCircle,
    Check,
    ArrowLeft,
    type LucideIcon
} from 'lucide-react';
import { CuponView } from '@/types/codigos';
import SpinnerLoader from '../ui/SpinerLoader';

export interface UpdateEstadoCuponModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (nuevoEstado: number) => Promise<void>;
    cupon: CuponView | null;
    isLoading?: boolean;
}

interface EstadoOption {
    id: number;
    label: string;
    Icon: LucideIcon;
    iconClass: string;
    color: string;
    descriptionColor: string;
    bgColor: string;
    description: string;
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
    const [isClosing, setIsClosing] = useState(false);
    const [selectedEstado, setSelectedEstado] = useState<number | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    React.useEffect(() => {
        if (isOpen) {
            setIsClosing(false);
            setSelectedEstado(null);
            setIsSubmitting(false);
        }
    }, [isOpen]);

    const effectiveIsClosing = isClosing || hookIsClosing;

    // Obtener estados válidos según el estado actual
    const estadosValidos = useMemo(() => {
        if (!cupon) return [];

        const estadoActual = cupon.estado;

        switch (estadoActual) {
            case 'ACTIVO': // Activo -> puede ir a Pausado o Cancelado
                return ESTADOS_DISPONIBLES.filter(estado => estado.id === 5 || estado.id === 6);
            case 'PAUSADO': // Pausado -> puede ir a Activo o Cancelado
                return ESTADOS_DISPONIBLES.filter(estado => estado.id === 1 || estado.id === 6);
            case 'CANCELADO': // Cancelado -> estado final, no puede cambiar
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
            console.error('Error updating estado:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen && !isMounted) return null;

    return (
        <div
            className={`fixed inset-0 z-9999 flex items-center justify-center backdrop-blur-sm bg-black/60 transition-opacity duration-300 ease-out ${isMounted && !effectiveIsClosing ? "opacity-100" : "opacity-0 pointer-events-none"}`}
            onClick={onClose}
        >
            <div
                className={`relative flex max-h-[93dvh] min-h-0 w-[95%] max-w-2xl flex-col overflow-hidden rounded-2xl bg-[var(--violet)] p-4 sm:p-8 text-[var(--white)] shadow-xl transition-all duration-300 ${isMounted && !effectiveIsClosing
                        ? "opacity-100 scale-100 translate-y-0"
                        : "opacity-0 scale-95 translate-y-8"
                    }`}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header — mismo patrón que CuponModalStep3Promocion */}
                <div
                    className={`mb-4 flex shrink-0 items-center justify-between transition-all duration-500 delay-100 ${isMounted && !effectiveIsClosing
                            ? "opacity-100 translate-y-0"
                            : "opacity-0 -translate-y-4"
                        }`}
                >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                        <div className="shrink-0 rounded-lg bg-[var(--violet-200)] p-2 text-[var(--violet-600)]">
                            <Settings size={24} />
                        </div>
                        <div className="min-w-0">
                            <span className="inline-block rounded-lg bg-[var(--violet-200)] px-3 py-1 text-sm font-bold text-[var(--violet-600)]">
                                Estado
                            </span>
                            <h2 className="mt-1 text-2xl font-bold text-[var(--white)]">Cambiar estado</h2>
                            <p className="text-sm text-[var(--violet-100)]">
                                Actualizar el estado del cupón
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="shrink-0 p-2 text-[var(--white)] transition-transform hover:scale-110 active:scale-90"
                        onClick={onClose}
                        disabled={isSubmitting || isLoading}
                        aria-label="Cerrar"
                    >
                        <svg
                            className="w-6 h-6"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    </button>
                </div>

                {/* Content */}
                <div
                    className={`min-h-0 flex-1 overflow-y-auto px-0.5 pb-1 transition-all duration-500 delay-200 ${isMounted && !effectiveIsClosing
                            ? "opacity-100 translate-y-0"
                            : "opacity-0 -translate-y-4"
                        }`}
                    style={{ maxHeight: 'calc(90vh - 220px)' }}
                >
                    {cupon && (
                        <div className="space-y-6 pb-2">
                            {/* Información del cupón */}
                            <div className="rounded-xl border border-white/20 bg-white/10 p-6 backdrop-blur-sm">
                                <p className="cupon-modal-section-label">Información del cupón</p>
                                <div className="mb-4 flex items-center gap-3">
                                    <Package size={20} className="text-white/90" />
                                    <h3 className="text-lg font-semibold text-white">
                                        Datos
                                    </h3>
                                </div>

                                <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-2">
                                    <div>
                                        <span className="text-white/70">Código</span>
                                        <p className="font-bold text-white">
                                            {cupon.codigo_publico}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="text-white/70">Tipo</span>
                                        <p className="flex items-center gap-2 font-bold capitalize text-white">
                                            {cupon.tipo === 'promocional' ? (
                                                <>
                                                    <Percent size={18} className="shrink-0 text-white/90" aria-hidden />
                                                    Promocional
                                                </>
                                            ) : (
                                                <>
                                                    <Coins size={18} className="shrink-0 text-white/90" aria-hidden />
                                                    Puntos
                                                </>
                                            )}
                                        </p>
                                    </div>
                                    {cupon.producto_nombre && (
                                        <div>
                                            <span className="text-white/70">
                                                Producto
                                            </span>
                                            <p className="font-bold text-white">
                                                {cupon.producto_nombre}
                                            </p>
                                        </div>
                                    )}
                                    {cupon.cantidad_puntos && (
                                        <div>
                                            <span className="text-white/70">
                                                Puntos
                                            </span>
                                            <p className="font-bold text-white">
                                                {cupon.cantidad_puntos.toLocaleString()}
                                            </p>
                                        </div>
                                    )}
                                    <div>
                                        <span className="text-white/70">
                                            Usos máximos
                                        </span>
                                        <p className="font-bold text-white">
                                            {cupon.uso_maximo}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="text-white/70">Expira</span>
                                        <p className="font-bold text-white">
                                            {new Date(cupon.fecha_expiracion).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Estado actual */}
                            <div className="rounded-xl border border-white/20 bg-white/10 p-6 backdrop-blur-sm">
                                <p className="cupon-modal-section-label">Estado actual</p>
                                {estadoActual && (() => {
                                    const EstadoActIcon = estadoActual.Icon;
                                    return (
                                    <div
                                        className={`${estadoActual.bgColor} rounded-lg border p-4`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <EstadoActIcon className={`size-8 shrink-0 ${estadoActual.iconClass}`} strokeWidth={2} aria-hidden />
                                            <div className="min-w-0">
                                                <p className={`font-bold ${estadoActual.color}`}>
                                                    {estadoActual.label}
                                                </p>
                                                <p className={`text-sm ${estadoActual.descriptionColor}`}>
                                                    {estadoActual.description}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    );
                                })()}
                            </div>

                            {/* Selección de nuevo estado */}
                            {estadosValidos.length > 0 ? (
                                <div className="space-y-4">
                                    <p className="cupon-modal-section-label">Nuevo estado</p>
                                    <div className="flex flex-col gap-3 p-0.5 sm:flex-row sm:gap-4">
                                        {estadosValidos.map((estado) => {
                                            const EstadoIcon = estado.Icon;
                                            return (
                                            <div
                                                key={estado.id}
                                                role="button"
                                                tabIndex={0}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter' || e.key === ' ') {
                                                        e.preventDefault();
                                                        setSelectedEstado(estado.id);
                                                    }
                                                }}
                                                className={`${estado.bgColor
                                                    } flex-1 cursor-pointer rounded-lg border p-4 transition-all duration-200 hover:shadow-md ${selectedEstado === estado.id
                                                        ? "border-[var(--violet)] ring-2 ring-[var(--violet)] shadow-lg"
                                                        : ""
                                                    }`}
                                                onClick={() => setSelectedEstado(estado.id)}
                                            >
                                                <div className="flex items-start gap-3">
                                                    <EstadoIcon className={`size-8 shrink-0 ${estado.iconClass}`} strokeWidth={2} aria-hidden />
                                                    <div className="min-w-0 flex-1">
                                                        <p className={`font-bold ${estado.color}`}>
                                                            {estado.label}
                                                        </p>
                                                        <p className={`text-sm ${estado.descriptionColor}`}>
                                                            {estado.description}
                                                        </p>
                                                    </div>
                                                    {selectedEstado === estado.id && (
                                                        <div className="shrink-0 rounded-full bg-[var(--violet)] p-1.5 text-white shadow-sm">
                                                            <Check className="size-4" strokeWidth={2.5} aria-hidden />
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ) : (
                                <div className="rounded-xl border border-amber-300/40 bg-amber-500/15 p-6 text-center backdrop-blur-sm">
                                    <AlertTriangle
                                        size={48}
                                        className="mx-auto mb-4 text-amber-300"
                                    />
                                    <h3 className="mb-2 text-lg font-semibold text-white">
                                        No se puede cambiar el estado
                                    </h3>
                                    <p className="text-sm text-white/80">
                                        {cupon.estado === 'CANCELADO'
                                            ? "Los cupones cancelados no pueden cambiar de estado."
                                            : "Este cupón no puede cambiar de estado en este momento."}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer — siempre visible con cupón; botones legibles (mismo criterio que CuponModalStep3Promocion) */}
                {cupon && (
                    <div
                        className={`mt-6 flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[var(--violet-200)] pt-6 transition-all duration-500 delay-400 ${isMounted && !effectiveIsClosing
                                ? "opacity-100 translate-y-0"
                                : "opacity-0 translate-y-4"
                            }`}
                    >
                        <Button
                            type="button"
                            variant="modalQuiet"
                            onClick={onClose}
                            disabled={isSubmitting || isLoading}
                            className="flex items-center"
                        >
                            <ArrowLeft size={16} className="mr-2 shrink-0" />
                            Cancelar
                        </Button>

                        {estadosValidos.length > 0 ? (
                            <Button
                                type="button"
                                onClick={handleConfirm}
                                disabled={!selectedEstado || isSubmitting || isLoading}
                                className="flex items-center"
                                variant="light"
                            >
                                {isSubmitting || isLoading ? (
                                    <div className="flex items-center gap-2">
                                        <SpinnerLoader />
                                        Actualizando...
                                    </div>
                                ) : (
                                    <>
                                        <Settings size={16} className="mr-2 shrink-0" />
                                        Actualizar estado
                                    </>
                                )}
                            </Button>
                        ) : null}
                    </div>
                )}
            </div>
        </div>
    );
};