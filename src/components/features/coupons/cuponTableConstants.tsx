import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { Circle, CircleDot, Clock, Pause, RefreshCw, XCircle } from 'lucide-react';

type EstadoOption = {
    value: number;
    label: string;
    Icon: LucideIcon;
    iconClassName?: string;
};

/** Matches backend `ESTADOS_CUPON_ENCARGADO` (Canjeado=2 is not listable). */
export const ESTADOS_CUPON_ENCARGADO = [1, 3, 4, 5, 6] as const;

export type EstadoCuponEncargado = (typeof ESTADOS_CUPON_ENCARGADO)[number];

export const ESTADO_OPTIONS: EstadoOption[] = [
    { value: 1, label: 'Activo', Icon: Circle, iconClassName: 'fill-green-500 text-green-500' },
    { value: 2, label: 'Canjeado', Icon: RefreshCw },
    { value: 3, label: 'Expirado', Icon: Clock },
    { value: 4, label: 'Agotado', Icon: CircleDot },
    { value: 5, label: 'Pausado', Icon: Pause },
    { value: 6, label: 'Cancelado', Icon: XCircle },
];

/** Filter select for encargado list endpoints — excludes Canjeado (2). */
export const ESTADO_SELECT_OPTIONS = ESTADO_OPTIONS.filter((opt) =>
    (ESTADOS_CUPON_ENCARGADO as readonly number[]).includes(opt.value)
).map(({ value, label }) => ({ value, label }));

export function isEstadoCuponEncargado(estado: number): estado is EstadoCuponEncargado {
    return (ESTADOS_CUPON_ENCARGADO as readonly number[]).includes(estado);
}

export function parseEstadoCuponEncargado(
    raw: string | number | undefined | null,
    fallback: EstadoCuponEncargado = 1
): EstadoCuponEncargado {
    const n = typeof raw === 'number' ? raw : Number(raw);
    if (!Number.isFinite(n) || !isEstadoCuponEncargado(n)) return fallback;
    return n;
}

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
