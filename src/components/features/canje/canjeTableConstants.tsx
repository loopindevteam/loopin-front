import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { Coins, Target, User } from 'lucide-react';
import { TipoHistorialCanje } from '@/types/canje';

type TipoVistaOption = {
    value: TipoHistorialCanje;
    label: string;
    Icon: LucideIcon;
    description: string;
};

export const TIPO_VISTA_OPTIONS: readonly TipoVistaOption[] = [
    { value: 'encargado', label: 'Encargado', Icon: User, description: 'Canjes realizados por encargado' },
    { value: 'promocion', label: 'Promocionales', Icon: Target, description: 'Canjes de cupones promocionales' },
    { value: 'puntos', label: 'Puntos', Icon: Coins, description: 'Canjes de cupones de puntos' },
];

export function getCanjeTipoVistaText(tipo: TipoHistorialCanje): string {
    const option = TIPO_VISTA_OPTIONS.find((opt) => opt.value === tipo);
    return option ? option.label : tipo;
}

export function CanjeTipoVistaLabel({
    tipo,
    className = '',
}: {
    tipo: TipoHistorialCanje;
    className?: string;
}) {
    const option = TIPO_VISTA_OPTIONS.find((opt) => opt.value === tipo);
    if (!option) {
        return <span className={className}>{tipo}</span>;
    }

    const { Icon, label } = option;

    return (
        <span className={`inline-flex items-center gap-1.5 ${className}`}>
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />
            {label}
        </span>
    );
}
