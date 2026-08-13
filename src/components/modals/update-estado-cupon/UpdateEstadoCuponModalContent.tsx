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
    <div className="space-y-5 pb-1">
        <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] p-4">
            <p className="cupon-modal-section-label">Información del cupón</p>
            <div className="mb-3 flex items-center gap-2">
                <Package size={16} className="text-[var(--lp-color-text-secondary)]" />
                <h3 className="text-sm font-semibold text-[var(--lp-color-text)]">Datos</h3>
            </div>

            <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <div>
                    <span className="text-xs text-[var(--lp-color-text-secondary)]">Código</span>
                    <p className="font-semibold text-[var(--lp-color-text)]">{cupon.codigo_publico}</p>
                </div>
                <div>
                    <span className="text-xs text-[var(--lp-color-text-secondary)]">Tipo</span>
                    <p className="flex items-center gap-2 font-semibold capitalize text-[var(--lp-color-text)]">
                        {cupon.tipo === "promocional" ? (
                            <>
                                <Percent size={16} className="shrink-0" aria-hidden />
                                Promocional
                            </>
                        ) : (
                            <>
                                <Coins size={16} className="shrink-0" aria-hidden />
                                Puntos
                            </>
                        )}
                    </p>
                </div>
                {cupon.producto_nombre ? (
                    <div>
                        <span className="text-xs text-[var(--lp-color-text-secondary)]">Producto</span>
                        <p className="font-semibold text-[var(--lp-color-text)]">{cupon.producto_nombre}</p>
                    </div>
                ) : null}
                {cupon.cantidad_puntos ? (
                    <div>
                        <span className="text-xs text-[var(--lp-color-text-secondary)]">Puntos</span>
                        <p className="font-semibold text-[var(--lp-color-text)]">
                            {cupon.cantidad_puntos.toLocaleString()}
                        </p>
                    </div>
                ) : null}
                <div>
                    <span className="text-xs text-[var(--lp-color-text-secondary)]">Usos máximos</span>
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

        <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] p-4">
            <p className="cupon-modal-section-label">Estado actual</p>
            {estadoActual
                ? (() => {
                      const EstadoActIcon = estadoActual.Icon;
                      return (
                          <div className={`${estadoActual.bgColor} rounded-[var(--lp-radius-md)] border p-3`}>
                              <div className="flex items-start gap-3">
                                  <EstadoActIcon
                                      className={`size-6 shrink-0 ${estadoActual.iconClass}`}
                                      strokeWidth={2}
                                      aria-hidden
                                  />
                                  <div className="min-w-0">
                                      <p className={`font-semibold ${estadoActual.color}`}>
                                          {estadoActual.label}
                                      </p>
                                      <p className={`text-sm ${estadoActual.descriptionColor}`}>
                                          {estadoActual.description}
                                      </p>
                                  </div>
                              </div>
                          </div>
                      );
                  })()
                : null}
        </div>

        {estadosValidos.length > 0 ? (
            <div className="space-y-3">
                <p className="cupon-modal-section-label">Nuevo estado</p>
                <div className="flex flex-col gap-2 sm:flex-row sm:gap-3">
                    {estadosValidos.map((estado) => {
                        const EstadoIcon = estado.Icon;
                        const selected = selectedEstado === estado.id;
                        return (
                            <button
                                type="button"
                                key={estado.id}
                                className={`${estado.bgColor} flex-1 cursor-pointer rounded-[var(--lp-radius-md)] border p-3 text-left transition-colors ${
                                    selected
                                        ? "border-[var(--lp-color-action-primary)] ring-2 ring-[var(--lp-color-action-primary)]/25"
                                        : "hover:border-[var(--lp-color-border)]"
                                }`}
                                onClick={() => onSelectEstado(estado.id)}
                            >
                                <div className="flex items-start gap-3">
                                    <EstadoIcon
                                        className={`size-6 shrink-0 ${estado.iconClass}`}
                                        strokeWidth={2}
                                        aria-hidden
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className={`font-semibold ${estado.color}`}>{estado.label}</p>
                                        <p className={`text-sm ${estado.descriptionColor}`}>
                                            {estado.description}
                                        </p>
                                    </div>
                                    {selected ? (
                                        <div className="shrink-0 rounded-full bg-[var(--lp-color-action-primary)] p-1 text-[var(--lp-color-action-on-primary)]">
                                            <Check className="size-3.5" strokeWidth={2.5} aria-hidden />
                                        </div>
                                    ) : null}
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>
        ) : (
            <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-warning-border)] bg-[var(--lp-color-warning-surface)] p-4 text-center">
                <AlertTriangle
                    size={32}
                    className="mx-auto mb-2 text-[var(--lp-color-warning)]"
                />
                <h3 className="mb-1 text-sm font-semibold text-[var(--lp-color-text)]">
                    No se puede cambiar el estado
                </h3>
                <p className="text-xs text-[var(--lp-color-text-secondary)]">
                    {cupon.estado === "CANCELADO"
                        ? "Los cupones cancelados no pueden cambiar de estado."
                        : "Este cupón no puede cambiar de estado en este momento."}
                </p>
            </div>
        )}
    </div>
);
