import React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Compra } from '@/types/venta';
import { formatDate, maskDNI } from '@/utils/utils';
import { logger } from '@/utils/logger';

interface CreateCompraColumnsOptions {
    onAnular?: (idCompra: number) => void;
}

export const createCompraColumns = (options?: CreateCompraColumnsOptions): ColumnDef<Compra>[] => {
    const { onAnular } = options || {};
    
    return [
    {
        accessorKey: 'com_nro_ticket',
        header: 'Nº Ticket',
        size: 120,
        cell: ({ row }) => {
            const ticket = row.getValue('com_nro_ticket') as string;
            return (
                <div className="font-mono text-sm">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        🎫 {ticket}
                    </span>
                </div>
            );
        },
    },
    {
        accessorKey: 'com_monto',
        header: 'Monto',
        size: 140,
        cell: ({ row }) => {
            const monto = row.getValue('com_monto') as number;
            return (
                <div className="text-left">
                    <span className="text-lg font-medium text-[var(--violet)]">
                        ${monto.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                    </span>
                </div>
            );
        },
    },
    {
        accessorKey: 'com_puntos_otorgados',
        header: 'np',
        size: 150,
        cell: ({ row }) => {
            const puntos = row.getValue('com_puntos_otorgados') as number;
            return (
                <div className="text-start">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-[var(--violet-50)] text-[var(--violet)]">
                        <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.293l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V13a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414z" clipRule="evenodd" />
                        </svg>
                        +{puntos.toLocaleString()}
                    </span>
                </div>
            );
        },
    },
    {
        accessorKey: 'com_fecha_compra',
        header: 'Fecha de Compra',
        size: 180,
        cell: ({ row }) => {
            const fecha = row.getValue('com_fecha_compra') as string;
            const fechaObj = new Date(fecha);

            return (
                <div className="text-sm">
                    <div className="text-[var(--black)] font-medium">
                        {formatDate(fecha)}
                    </div>
                    <div className="text-xs text-[var(--gray-400)]">
                        {fechaObj.toLocaleTimeString('es-AR', {
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit'
                        })}
                    </div>
                </div>
            );
        },
    },
    {
        accessorKey: 'usu_cli_dni',
        header: 'DNI Cliente',
        cell: ({ row }) => {
            const dni = row.getValue('usu_cli_dni') as string;
            const maskedDNI = maskDNI(dni);
            return (
                <div className="text-start">
                    <span className="text-xs font-mono px-2 py-1 text-[var(--gray-400)]">{maskedDNI}</span>
                </div>
            );
        },
    },
    {
        id: 'ratio_puntos',
        header: 'Ratio P/$1.000',
        size: 100,
        cell: ({ row }) => {
            const monto = row.getValue('com_monto') as number;
            const puntos = row.getValue('com_puntos_otorgados') as number;
            const ratio = monto > 0 ? ((puntos * 1000) / monto).toFixed(2) : '0.00';

            return (
                <div className="text-start">
                    <span className="text-xs font-mono font-medium px-2 py-1 bg-[var(--violet-50)] text-[var(--violet)] rounded">
                        {ratio}
                    </span>
                </div>
            );
        },
    },
    {
        accessorKey: 'com_estado',
        header: 'Estado',
        size: 120,
        cell: ({ row }) => {
            const estado = row.getValue('com_estado') as number;
            const isAnulada = estado === 7;
            const isConfirmada = estado === 8;

            return (
                <div className="text-start">
                    {isAnulada ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                            ANULADA
                        </span>
                    ) : isConfirmada ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            CONFIRMADA
                        </span>
                    ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                            {estado}
                        </span>
                    )}
                </div>
            );
        },
    },
    {
        id: 'acciones',
        header: 'Acciones',
        size: 120,
        cell: ({ row }) => {
            const compra = row.original;
            const estado = compra.com_estado;
            const isAnulada = estado === 7;
            const isConfirmada = estado === 8;

            const handleAnularClick = () => {
                if (onAnular && isConfirmada) {
                    logger.log('🔴 [VentaColumns] handleAnularClick - compra completa:', compra);
                    logger.log('🔴 [VentaColumns] handleAnularClick - compra.com_id:', compra.com_id);
                    onAnular(compra.com_id);
                }
            };

            if (isAnulada) {
                return (
                    <div className="text-start">
                        <span className="text-xs text-gray-400 italic">No disponible</span>
                    </div>
                );
            }

            if (isConfirmada && onAnular) {
                return (
                    <div className="text-start">
                        <button
                            onClick={handleAnularClick}
                            className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-md hover:bg-red-100 transition-colors"
                        >
                            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            Anular
                        </button>
                    </div>
                );
            }

            return null;
        },
    },
];
};