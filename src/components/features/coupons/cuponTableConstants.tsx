import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { Circle, CircleDot, Clock, Pause, RefreshCw, XCircle } from 'lucide-react';

type EstadoOption = {
    value: number;
    label: string;
    Icon: LucideIcon;
    iconClassName?: string;
};

export const ESTADO_OPTIONS: EstadoOption[] = [
    { value: 1, label: 'Activo', Icon: Circle, iconClassName: 'fill-green-500 text-green-500' },
    { value: 2, label: 'Canjeado', Icon: RefreshCw },
    { value: 3, label: 'Expirado', Icon: Clock },
    { value: 4, label: 'Agotado', Icon: CircleDot },
    { value: 5, label: 'Pausado', Icon: Pause },
    { value: 6, label: 'Cancelado', Icon: XCircle },
];

export const ESTADO_SELECT_OPTIONS = ESTADO_OPTIONS.map(({ value, label }) => ({ value, label }));

export function getEstadoLabel(estado: number): string {
    const option = ESTADO_OPTIONS.find((opt) => opt.value === estado);
    return option ? option.label : `Estado ${estado}`;
}

export function EstadoLabel({
    estado,
    className = '',
}: {
    estado: number;
    className?: string;
}) {
    const option = ESTADO_OPTIONS.find((opt) => opt.value === estado);
    if (!option) {
        return <span className={className}>Estado {estado}</span>;
    }

    const { Icon, label, iconClassName } = option;

    return (
        <span className={`inline-flex items-center gap-1.5 ${className}`}>
            <Icon className={`h-3.5 w-3.5 shrink-0 ${iconClassName ?? ''}`} aria-hidden />
            {label}
        </span>
    );
}
