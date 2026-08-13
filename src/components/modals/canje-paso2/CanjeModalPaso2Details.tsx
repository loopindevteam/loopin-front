"use client";

import React from "react";
import { CheckCircle, Gift, User, Package, Calendar } from "lucide-react";
import { ValidarCodigoClienteResponse, ValidarCodigoPromocionResponse } from "@/types/canje";

interface CanjeModalPaso2DetailsProps {
    isMounted: boolean;
    isClosing: boolean;
    validacion: ValidarCodigoClienteResponse | ValidarCodigoPromocionResponse;
    esCodigoCliente: boolean;
    esCodigoPromocion: boolean;
    datosCliente: ValidarCodigoClienteResponse["codigo_cliente"] | ValidarCodigoPromocionResponse["cliente"];
    datosProducto: string;
    datosCodigo: ValidarCodigoPromocionResponse["codigo_promocional"] | null;
}

export const CanjeModalPaso2Details: React.FC<CanjeModalPaso2DetailsProps> = ({
    isMounted,
    isClosing,
    validacion,
    esCodigoPromocion,
    datosCliente,
    datosProducto,
    datosCodigo,
}) => (
    <div
        className={`space-y-4 transition-opacity duration-300 ${
            isMounted && !isClosing ? "opacity-100" : "opacity-0"
        }`}
    >
        <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-success-border)] bg-[var(--lp-color-success-surface)] p-3">
            <div className="flex items-start gap-2 text-[var(--lp-color-success)]">
                <CheckCircle size={18} className="mt-0.5 shrink-0" />
                <div>
                    <p className="text-sm font-semibold text-[var(--lp-color-text)]">
                        Validación exitosa
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--lp-color-text-secondary)]">
                        {validacion.mensaje}
                    </p>
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] p-3">
                <div className="mb-2 flex items-center gap-2 text-[var(--lp-color-text-secondary)]">
                    <User size={16} />
                    <span className="text-xs font-semibold uppercase tracking-wide">Cliente</span>
                </div>
                <p className="font-semibold text-[var(--lp-color-text)]">
                    {datosCliente.cli_nom} {datosCliente.cli_ape}
                </p>
                <p className="text-sm text-[var(--lp-color-text-secondary)]">
                    DNI: {datosCliente.cli_dni}
                </p>
                <p className="mt-1 text-xs text-[var(--lp-color-text-secondary)]">
                    <Calendar size={12} className="mr-1 inline" />
                    Nac. {new Date(datosCliente.cli_fec_nac).toLocaleDateString()}
                </p>
            </div>

            <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] p-3">
                <div className="mb-2 flex items-center gap-2 text-[var(--lp-color-text-secondary)]">
                    <Package size={16} />
                    <span className="text-xs font-semibold uppercase tracking-wide">
                        {esCodigoPromocion ? "Promoción" : "Producto"}
                    </span>
                </div>
                <p className="font-semibold text-[var(--lp-color-text)]">{datosProducto}</p>
                <p className="text-sm text-[var(--lp-color-text-secondary)]">
                    {esCodigoPromocion ? "Promoción especial" : "Canje por puntos"}
                </p>
            </div>
        </div>

        {esCodigoPromocion && datosCodigo ? (
            <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-brand-200)] bg-[var(--lp-color-action-secondary)] p-3">
                <div className="mb-2 flex items-center gap-2">
                    <Gift size={16} className="text-[var(--lp-color-action-primary)]" />
                    <span className="text-sm font-semibold text-[var(--lp-color-text)]">
                        Código promocional
                    </span>
                </div>
                <div className="space-y-1 text-xs text-[var(--lp-color-text-secondary)]">
                    <p>
                        <strong className="text-[var(--lp-color-text)]">Código:</strong>{" "}
                        {datosCodigo.cod_prom_publico}
                    </p>
                    <p>
                        <strong className="text-[var(--lp-color-text)]">Emisión:</strong>{" "}
                        {new Date(datosCodigo.cod_prom_fecha_emision).toLocaleDateString()}
                    </p>
                    <p>
                        <strong className="text-[var(--lp-color-text)]">Uso máx.:</strong>{" "}
                        {datosCodigo.cod_prom_uso_max}
                    </p>
                    <p>
                        <strong className="text-[var(--lp-color-text)]">Estado:</strong>{" "}
                        {datosCodigo.est_cod_nom}
                    </p>
                </div>
            </div>
        ) : null}

        <p className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-warning-border)] bg-[var(--lp-color-warning-surface)] px-3 py-2 text-[11px] leading-snug text-[var(--lp-color-text-secondary)]">
            Al confirmar, el canje se procesa de inmediato y no se puede deshacer.
        </p>
    </div>
);
