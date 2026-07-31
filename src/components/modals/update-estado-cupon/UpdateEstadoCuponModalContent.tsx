"use client";

import React from "react";
import {
    AlertTriangle,
    Package,
    Percent,
    Coins,
    Check,
    type LucideIcon,
} from "lucide-react";
import { CuponView } from "@/types/codigos";

export interface EstadoOption {
    id: number;
    label: string;
    Icon: LucideIcon;
    iconClass: string;
    color: string;
    descriptionColor: string;
    bgColor: string;
    description: string;
}

interface UpdateEstadoCuponModalContentProps {
    cupon: CuponView;
    estadoActual: EstadoOption | undefined;
    estadosValidos: EstadoOption[];
    selectedEstado: number | null;
    onSelectEstado: (id: number) => void;
}

export const UpdateEstadoCuponModalContent: React.FC<UpdateEstadoCuponModalContentProps> = ({
    cupon,
    estadoActual,
    estadosValidos,
    selectedEstado,
    onSelectEstado,
}) => (
    <div className="space-y-6 pb-2">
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
                        {cupon.tipo === "promocional" ? (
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

        {estadosValidos.length > 0 ? (
            <div className="space-y-4">
                <p className="cupon-modal-section-label">Nuevo estado</p>
                                <div className="flex flex-col gap-3 p-0.5 sm:flex-row sm:gap-4">
                                    {estadosValidos.map((estado) => {
                                        const EstadoIcon = estado.Icon;
                                        return (
                                            <button
                                                type="button"
                                                key={estado.id}
                                                className={`${estado.bgColor
                                                    } flex-1 cursor-pointer rounded-lg border p-4 text-left transition-all duration-200 hover:shadow-md ${selectedEstado === estado.id
                                                        ? "border-[var(--violet)] ring-2 ring-[var(--violet)] shadow-lg"
                                                        : ""
                                                    }`}
                                                onClick={() => onSelectEstado(estado.id)}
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
                                            </button>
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
                    {cupon.estado === "CANCELADO"
                        ? "Los cupones cancelados no pueden cambiar de estado."
                        : "Este cupón no puede cambiar de estado en este momento."}
                </p>
            </div>
        )}
    </div>
);
