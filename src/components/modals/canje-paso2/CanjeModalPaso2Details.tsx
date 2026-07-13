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
    <div className="space-y-6">
        <div
            className={`bg-green-100 border border-green-300 rounded-lg p-4 transition-all duration-500 delay-200 ${isMounted && !isClosing
                ? "opacity-100 translate-y-0"
                : "opacity-0 -translate-y-4"
                }`}
        >
            <div className="flex items-center text-green-800">
                <CheckCircle size={20} className="mr-3" />
                <div>
                    <span className="font-medium">Validación exitosa</span>
                    <p className="text-sm mt-1">{validacion.mensaje}</p>
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div
                className={`transition-all duration-500 delay-250 ${isMounted && !isClosing
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 -translate-y-4"
                    }`}
            >
                <div className="flex items-center gap-2 border-b border-[var(--violet-200)] pb-3 mb-4">
                    <User size={20} className="text-[var(--violet-200)]" />
                    <h3 className="text-lg font-semibold text-[var(--violet-100)]">
                        Datos del cliente
                    </h3>
                </div>

                <div className="space-y-3">
                    <div className="bg-[var(--violet-600)] rounded-lg p-4 border border-[var(--violet-200)]  min-h-[110px] flex items-center">
                        <div className="flex items-center gap-3">
                            <User size={40} className="text-[var(--violet-200)]" />
                            <div>
                                <h4 className="font-bold text-lg">
                                    {datosCliente.cli_nom} {datosCliente.cli_ape}
                                </h4>
                                <p className="text-[var(--violet-50)]">
                                    DNI: {datosCliente.cli_dni}
                                </p>
                                <p className="text-[var(--violet-50)] text-sm">
                                    <Calendar size={14} className="inline mr-1" />
                                    Nacimiento:{" "}
                                    {new Date(
                                        datosCliente.cli_fec_nac
                                    ).toLocaleDateString()}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div
                className={`transition-all duration-500 delay-300 ${isMounted && !isClosing
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 -translate-y-4"
                    }`}
            >
                <div className="flex items-center gap-2 border-b border-[var(--violet-200)] pb-3 mb-4">
                    <Package size={20} className="text-[var(--violet-200)]" />
                    <h3 className="text-lg font-semibold text-[var(--violet-100)]">
                        {esCodigoPromocion ? "Promoción" : "Producto a Canjear"}
                    </h3>
                </div>

                <div className="space-y-3">
                    <div className="bg-[var(--violet-600)] rounded-lg p-4 border border-[var(--violet-200)] min-h-[110px] flex items-center">
                        <div className="flex items-center gap-3">
                            <Package size={40} className="text-[var(--violet-200)]" />
                            <div>
                                <h4 className="font-bold text-lg">{datosProducto}</h4>
                                <p className="text-[var(--violet-50)]">
                                    {esCodigoPromocion
                                        ? "Promoción especial"
                                        : "Canje por puntos"}
                                </p>
                            </div>
                        </div>
                    </div>

                    {esCodigoPromocion && datosCodigo && (
                        <div className="space-y-3">
                            <div className="bg-purple-100 border border-purple-200 rounded-lg p-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <Gift size={20} className="text-purple-600" />
                                    <span className="font-bold text-purple-800">
                                        Código promocional
                                    </span>
                                </div>
                                <div className="space-y-1 text-sm text-purple-700">
                                    <p>
                                        <strong>Código:</strong>{" "}
                                        {datosCodigo.cod_prom_publico}
                                    </p>
                                    <p>
                                        <strong>Emisión:</strong>{" "}
                                        {new Date(
                                            datosCodigo.cod_prom_fecha_emision
                                        ).toLocaleDateString()}
                                    </p>
                                    <p>
                                        <strong>Uso máximo:</strong>{" "}
                                        {datosCodigo.cod_prom_uso_max} veces
                                    </p>
                                    <p>
                                        <strong>Estado:</strong> {datosCodigo.est_cod_nom}
                                    </p>
                                    <p>
                                        <strong>Términos</strong> {datosCodigo.cod_prom_tyc}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>

        <div
            className={`bg-[var(--violet-600)] rounded-lg p-4 border border-[var(--violet-200)] transition-all duration-500 delay-350 ${isMounted && !isClosing
                ? "opacity-100 translate-y-0"
                : "opacity-0 -translate-y-4"
                }`}
        >
            <div className="flex items-start gap-3">
                <div className="text-[var(--violet-200)]">
                    <svg
                        className="w-5 h-5"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                    >
                        <path
                            fillRule="evenodd"
                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                            clipRule="evenodd"
                        />
                    </svg>
                </div>
                <div className="text-sm text-[var(--violet-100)]">
                    <p className="font-medium mb-1">Confirmar canje:</p>
                    <p className="text-xs">
                        Una vez confirmado, el canje se procesará inmediatamente y
                        no podrá deshacerse. Asegúrese de que todos los datos sean
                        correctos antes de proceder.
                    </p>
                </div>
            </div>
        </div>
    </div>
);
