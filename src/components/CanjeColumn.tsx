import React from 'react';
import { ColumnDef } from '@tanstack/react-table';

import Button from './ui/buttons/Button';
import { formatDate, maskDNI } from '@/utils/utils';
import { CanjeUnificado, TipoHistorialCanje } from '@/types/canje';
import { Coins } from 'lucide-react';

interface CanjeActionsProps {
    canje: CanjeUnificado;
    onDelete: (canje: CanjeUnificado) => void;
}

const CanjeActions: React.FC<CanjeActionsProps> = ({ canje, onDelete }) => {
    return (
        <div className="flex items-center space-x-2">
            <Button
                size="sm"
                variant="danger"
                onClick={() => onDelete(canje)}
                title="Anular canje"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
            </Button>
        </div>
    );
};

export const createCanjeColumns = (
    onDelete: (canje: CanjeUnificado) => void
): ColumnDef<CanjeUnificado>[] => [
        /* Borrar columna TIPO en todas las grillas
        {
            accessorKey: 'tipo',
            header: 'Tipo',
            cell: ({ row }) => {
                const tipo = row.getValue('tipo') as TipoHistorialCanje;
                return (
                    <div className="text-start">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${tipo === 'encargado'
                            ? 'bg-blue-100 text-gray-700'
                            : tipo === 'promocion'
                                ? 'bg-purple-100 text-gray-700'
                                : tipo === 'puntos'
                                    ? 'bg-yellow-100 text-gray-700'
                                    : 'bg-gray-100 text-gray-700'
                            }`}>
                            {tipo === 'encargado' ? (
                                <>👤 Encargado</>
                            ) : tipo === 'promocion' ? (
                                <>🎯 Promocional</>
                            ) : tipo === 'puntos' ? (
                                <>💰 Puntos</>
                            ) : (
                                <>📋 Cliente</>
                            )}
                        </span>
                    </div>
                );
            },
        },
        */
        /* En grilla de puntos borrar columna TICKET (no incluir cuando tipoVista === 'puntos') */
        {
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
                            {/* En todas las grillas sacar emoji de TICKET y PRODUCTO - 📋 */} {ticket}
                        </span>
                    </div>
                );
            },
        },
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

                return (
                    <div className="flex items-center">
                        <div className="shrink-0 h-8 w-8 bg-gray-100 rounded-lg flex items-center justify-center">
                            <span className="text-sm text-gray-500">{/* 🍽️ - sacar emoji en todas las grillas */}</span>
                        </div>
                        <div className="ml-3">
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
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-gray-100 font-mono text-sm text-gray-500">
                            🏷️ {codigo}
                        </span>
                    </div>
                );
            },
        },
        /* En grilla de puntos borrar columna ENCARGADO */
        {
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
        },
        /* En grilla encargado promocional y puntos, borrar columna PUNTOS
        {
            accessorKey: 'puntos_trans',
            header: 'Puntos',
            cell: ({ row }) => {
                const tipo = row.original.tipo;
                const puntos = row.original.puntos_trans;

                if (tipo === 'promocion') {
                    return (
                        <div className="text-start">
                            <span className="text-gray-700">
                                🎁 Promoción
                            </span>
                        </div>
                    );
                }

                if (tipo === 'puntos' && puntos) {
                    return (
                        <div className="text-start">
                            <span className="inline-flex items-start px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-gray-700">
                                <Coins size={16} />
                                +{puntos.toLocaleString()}
                            </span>
                        </div>
                    );
                }

                if (tipo === 'encargado') {
                    return (
                        <div className="text-start">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-gray-700 gap-2">
                                <Coins size={16} />
                                Canje
                            </span>
                        </div>
                    );
                }

                return (
                    <div className="text-center text-gray-400">
                        <span className="text-gray-400 text-xs">-</span>
                    </div>
                );
            },
        },
        */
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
        // {
        //     id: 'actions',
        //     header: 'Acciones',
        //     size: 100,
        //     cell: ({ row }) => (
        //         <CanjeActions
        //             canje={row.original}
        //             onDelete={onDelete}
        //         />
        //     ),
        // },
    ];