import React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { X } from 'lucide-react';
import { Compra } from '@/types/venta';
import { formatDate, maskDNI, formatPuntos } from '@/utils/utils';
import { StatusBadge } from '@/components/ui/StatusBadge';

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
                <div className="font-mono text-sm text-gray-500">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-gray-100 font-mono text-sm text-gray-500">
                        {ticket}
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
                <div className="text-right tabular-nums">
                    <span className="text-sm font-medium text-gray-900">
                        ${monto.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                    </span>
                </div>
            );
        },
    },
    {
        accessorKey: 'com_puntos_otorgados',
        header: 'Puntos otorgados',
        size: 150,
        cell: ({ row }) => {
            const puntos = row.getValue('com_puntos_otorgados') as number | null | undefined;
            return (
                <div className="text-start tabular-nums">
                    <span className="text-sm text-gray-700">
                        +{formatPuntos(puntos)}
                    </span>
                </div>
            );
        },
    },
    {
        accessorKey: 'com_fecha_compra',
        header: 'Fecha de venta',
        size: 180,
        cell: ({ row }) => {
            const fecha = row.getValue('com_fecha_compra') as string;

            return (
                <div>
                    <div className="text-sm text-gray-900">
                        {formatDate(fecha)}
                    </div>
                    <div className="text-xs text-gray-500">
                        {new Date(fecha).toLocaleTimeString('es-AR', {
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                        })}
                    </div>
                </div>
            );
        },
    },
    {
        accessorKey: 'usu_cli_dni',
        header: 'DNI del cliente',
        cell: ({ row }) => {
            const dni = row.getValue('usu_cli_dni') as string | number;
            return (
                <span className="text-gray-700">{maskDNI(dni)}</span>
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

            if (isAnulada) {
                return <StatusBadge tone="danger">Anulada</StatusBadge>;
            }
            if (isConfirmada) {
                return <StatusBadge tone="success">Confirmada</StatusBadge>;
            }
            return <StatusBadge tone="neutral">{estado}</StatusBadge>;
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
                    onAnular(compra.com_id);
                }
            };

            if (isAnulada) {
                return (
                    <span className="text-xs text-gray-400">No disponible</span>
                );
            }

            if (isConfirmada && onAnular) {
                return (
                    <button
                        type="button"
                        onClick={handleAnularClick}
                        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-50"
                        title="Anular venta"
                        aria-label="Anular venta"
                    >
                        <X className="h-3.5 w-3.5 shrink-0" aria-hidden />
                        Anular
                    </button>
                );
            }

            return null;
        },
    },
];
};
