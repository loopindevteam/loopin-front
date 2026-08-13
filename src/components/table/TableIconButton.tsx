import React from 'react';
import { PANEL_CONTROL_RADIUS } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';

type TableIconButtonTone = 'default' | 'primary' | 'danger';

type TableIconButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
    tone?: TableIconButtonTone;
    label: string;
};

const TONE_CLASS: Record<TableIconButtonTone, string> = {
    default:
        'text-[var(--lp-color-text-secondary)] hover:bg-[var(--lp-color-surface-subtle)] hover:text-[var(--violet)]',
    primary:
        'text-[var(--violet)] hover:bg-[var(--violet-50)] hover:text-[var(--violet)]',
    danger:
        'text-[var(--lp-color-danger)] hover:bg-red-50 hover:text-[var(--lp-color-danger)]',
};

/**
 * Acción densa de fila (solo icono). No usar el Button de CTAs:
 * ese fuerza min-h-11 y se ve fuera de escala en tablas.
 */
export function TableIconButton({
    tone = 'default',
    label,
    className,
    type = 'button',
    children,
    ...props
}: TableIconButtonProps) {
    return (
        <button
            type={type}
            title={label}
            aria-label={label}
            className={cn(
                'inline-flex h-8 w-8 shrink-0 items-center justify-center',
                PANEL_CONTROL_RADIUS,
                'transition-colors disabled:pointer-events-none disabled:opacity-40',
                TONE_CLASS[tone],
                className,
            )}
            {...props}
        >
            {children}
        </button>
    );
}
