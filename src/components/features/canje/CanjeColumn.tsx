import React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Tag } from 'lucide-react';

import { ProductImage } from '@/components/ui/ProductImage';
import { formatDate, maskDNI } from '@/utils/utils';
import { CanjeUnificado, TipoHistorialCanje } from '@/types/canje';

const colTicket: ColumnDef<CanjeUnificado> = {
    accessorKey: 'nro_ticket',
    header: 'Ticket',
    cell: ({ row }) => {
        const ticket = row.getValue('nro_ticket') as string;
        if (!ticket) {
            return (
                <div className="text-start text-gray-400">
                    <span className="text-gray-400 text-xs">-</span>
                </div>
            );
        }
        return (
            <div className="font-mono text-sm text-gray-500">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-gray-100 font-mono text-sm text-gray-500">
                    {ticket}
                </span>
            </div>
        );
    },
};

const colEncargado: ColumnDef<CanjeUnificado> = {
    accessorKey: 'encargado_nombre',
    header: 'Encargado',
    cell: ({ row }) => {
        const encargado = row.getValue('encargado_nombre') as string;
        const tipo = row.original.tipo;

        if (!encargado || tipo === 'cliente') {
            return (
                <div className="text-start text-gray-400">
                    <span className="text-gray-400 text-xs">-</span>
                </div>
            );
        }

        return (
            <div className="font-medium text-gray-900">
                {encargado}
            </div>
        );
    },
};

export const createCanjeColumns = (
     
    onDelete: (canje: CanjeUnificado) => void,
    tipoVista?: TipoHistorialCanje
): ColumnDef<CanjeUnificado>[] => {
    const esVistaPuntos = tipoVista === 'puntos';
    return [
        ...(esVistaPuntos ? [] : [colTicket]),
        {
            accessorKey: 'usu_dni',
            header: 'Cliente',
            cell: ({ row }) => {
                const dni = (row.getValue('usu_dni') ?? '') as string;
                return (
                    <div>
                        <div className="text-gray-700">
                            DNI: {maskDNI(dni)}
                        </div>
                    </div>
                );
            },
        },
        /* En grilla de puntos borrar columna PRODUCTO */
        {
            accessorKey: 'producto_nombre',
            header: 'Producto',
            cell: ({ row }) => {
                const producto = row.getValue('producto_nombre') as string;
                const tipo = row.original.tipo;

                if (!producto) {
                    return (
                        <div className="text-start text-gray-400">
                            <span className="text-gray-400 text-xs">
                                {tipo === 'puntos' ? (<>Cupón de puntos</>) : '-'}
                            </span>
                        </div>
                    );
                }

                const img = row.original.producto_img?.trim();
                return (
                    <div className="flex items-center">
                        {img ? <ProductImage src={img} alt={producto} size={32} /> : null}
                        <div className={img ? 'ml-3' : undefined}>
                            <div className="font-medium text-gray-900">{producto}</div>
                        </div>
                    </div>
                );
            },
        },
        /* En grilla encargado mostrar el codigo de canje en columna CODIGO (codigo_publico) */
        {
            accessorKey: 'codigo_publico',
            header: 'Código',
            cell: ({ row }) => {
                const codigo = row.getValue('codigo_publico') as string;
                if (!codigo) {
                    return (
                        <div className="text-center text-gray-400">
                            <span className="text-gray-400 text-xs">-</span>
                        </div>
                    );
                }
                return (
                    <div className="font-mono text-sm text-gray-500">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gray-100 font-mono text-sm text-gray-500">
                            <Tag className="h-3 w-3 shrink-0" aria-hidden />
                            {codigo}
                        </span>
                    </div>
                );
            },
        },
        ...(esVistaPuntos ? [] : [colEncargado]),
        {
            accessorKey: 'fecha_canje',
            header: 'Fecha',
            cell: ({ row }) => {
                const fecha = row.getValue('fecha_canje') as string;
                return (
                    <div>
                        <div className="text-sm text-gray-900">{formatDate(fecha)}</div>
                        <div className="text-xs text-gray-500">
                            {new Date(fecha).toLocaleTimeString('es-AR', {
                                hour: '2-digit',
                                minute: '2-digit'
                            })}
                        </div>
                    </div>
                );
            },
        },
    ];
};