'use client';

import type { LucideIcon } from 'lucide-react';
import { AlertCircle, Inbox } from 'lucide-react';
import { panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';

export type PanelFeedbackVariant = 'empty' | 'error';

export type PanelFeedbackAction = {
    label: string;
    onClick: () => void;
};

export type PanelFeedbackProps = {
    variant?: PanelFeedbackVariant;
    icon?: LucideIcon;
    title: string;
    description?: string;
    action?: PanelFeedbackAction;
    className?: string;
};

const DEFAULT_ICON: Record<PanelFeedbackVariant, LucideIcon> = {
    empty: Inbox,
    error: AlertCircle,
};

/**
 * Empty / error feedback for encargado (and similar) panels.
 * Same chrome for both variants — no red+primary clash on recoverable errors.
 */
export default function PanelFeedback({
    variant = 'empty',
    icon,
    title,
    description,
    action,
    className,
}: PanelFeedbackProps) {
    const Icon = icon ?? DEFAULT_ICON[variant];

    return (
        <div
            className={cn(
                'flex flex-col items-center justify-center rounded-[var(--lp-radius-lg)] border border-dashed border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] px-6 py-12 text-center',
                className
            )}
            role={variant === 'error' ? 'alert' : undefined}
        >
            <Icon
                className="mb-3 size-10 text-[var(--lp-color-text-secondary)]"
                aria-hidden
            />
            <h3 className="text-base font-semibold text-[var(--lp-color-text)]">
                {title}
            </h3>
            {description ? (
                <p className="mt-1 max-w-sm text-sm text-[var(--lp-color-text-secondary)]">
                    {description}
                </p>
            ) : null}
            {action ? (
                <button
                    type="button"
                    className={cn(panelToolbarBtnClass('primary'), 'mt-4')}
                    onClick={action.onClick}
                >
                    {action.label}
                </button>
            ) : null}
        </div>
    );
}
