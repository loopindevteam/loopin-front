import React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { ClienteCompleto } from '@/types/clienteCompleto';
import { formatDate, calculateAge, maskDNI } from '@/utils/utils';
import { Eye } from 'lucide-react';

interface CreateClienteColumnsProps {
    onViewHistorial?: (cliente: ClienteCompleto) => void;
}

export const createClienteColumns = (props?: CreateClienteColumnsProps): ColumnDef<ClienteCompleto>[] => [
    {
        accessorKey: "cli_id",
        header: "ID",
        size: 80,
        cell: ({ row }) => (
            <span className="font-mono text-sm text-gray-500">
                #{row.getValue("cli_id")}
            </span>
        ),
    },
    {
        accessorKey: "cli_nom",
        header: "Nombre",
        cell: ({ row }) => {
            const nombre = row.getValue("cli_nom") as string;
            return (
                <div className="font-medium text-gray-900">
                    {nombre}
                </div>
            );
        },
    },
    {
        accessorKey: "cli_ape",
        header: "Apellido",
        cell: ({ row }) => (
            <span className="text-gray-700">{row.getValue("cli_ape")}</span>
        ),
    },
    {
        accessorKey: "cli_dni",
        header: "DNI",
        cell: ({ row }) => {
            const dni = (row.getValue("cli_dni") ?? "") as string;
            return (
                <span className="text-gray-700">{maskDNI(dni)}</span>
            );
        },
    },
    {
        accessorKey: "cli_fec_nac",
        header: "Edad",
        cell: ({ row }) => {
            const fechaNac = row.getValue("cli_fec_nac") as string;
            const edad = calculateAge(fechaNac);
            return (
                <div>
                    <div className="text-sm text-gray-900">{edad} años</div>
                    <div className="text-xs text-gray-500">{formatDate(fechaNac)}</div>
                </div>
            );
        },
    },
    {
        accessorKey: "tar_fecha_emision",
        header: "Fecha de emisión",
        cell: ({ row }) => {
            const fechaNac = row.getValue("tar_fecha_emision") as string;
            // const edad = calculateAge(fechaNac);
            return (
                <div>
                    {/* <div className="text-sm text-gray-900">{edad} años</div> */}
                    <div className="text-xs text-gray-500">{formatDate(fechaNac)}</div>
                </div>
            );
        },
    },
    {
        accessorKey: "tar_puntos_disponibles",
        header: "Puntos disponibles",
        cell: ({ row }) => (
            <span className="text-gray-700">{row.getValue("tar_puntos_disponibles")}</span>
        ),
    },
    {
        id: "actions",
        header: "Acciones",
        cell: ({ row }) => {
            const cliente = row.original;
            const hasTarjeta = cliente.tar_id !== undefined && cliente.tar_id !== null;

            if (!hasTarjeta || !props?.onViewHistorial) {
                return (
                    <span className="text-gray-400 text-xs">Sin tarjeta</span>
                );
            }

            return (
                <button type="button"
                    onClick={() => props.onViewHistorial?.(cliente)}
                    className="inline-flex items-center justify-center p-2 text-[var(--violet)] hover:bg-[var(--violet-50)] rounded-lg transition-colors"
                    title="Ver historial de tarjeta"
                >
                    <Eye size={18} />
                </button>
            );
        },
    },
];