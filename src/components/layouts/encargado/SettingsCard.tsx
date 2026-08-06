'use client';

import type { ReactNode } from 'react';
import { PANEL_CONTROL_RADIUS } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';
import { PageRevealItem } from '@/components/ui/PageReveal';

interface SettingsCardProps {
    title: string;
    subtitle?: string;
    icon: ReactNode;
    /** Acción opcional a la derecha del header (ej. botón de info/ayuda). */
    headerAction?: ReactNode;
    children: ReactNode;
    className?: string;
    delay?: number;
}

export default function SettingsCard({
    title,
    subtitle,
    icon,
    headerAction,
    children,
    className = '',
    delay,
}: SettingsCardProps) {
    return (
        <PageRevealItem delay={delay} className={cn(className)}>
            <div
                className={cn(
                    'rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] p-5 sm:p-6'
                )}
            >
                <div
                    className={cn(
                        'mb-4 flex gap-3',
                        headerAction ? 'items-start justify-between' : 'items-center'
                    )}
                >
                    <div className="flex min-w-0 items-center gap-3">
                        <div
                            className={cn(
                                'flex size-9 shrink-0 items-center justify-center border border-[var(--lp-brand-200)] bg-[var(--lp-color-action-secondary)] text-[var(--lp-color-action-primary)]',
                                PANEL_CONTROL_RADIUS
                            )}
                        >
                            {icon}
                        </div>
                        <div className="min-w-0">
                            <h3 className="text-base font-semibold text-[var(--lp-color-text)] sm:text-lg">
                                {title}
                            </h3>
                            {subtitle ? (
                                <p className="text-sm text-[var(--lp-color-text-secondary)]">
                                    {subtitle}
                                </p>
                            ) : null}
                        </div>
                    </div>
                    {headerAction}
                </div>
                {children}
            </div>
        </PageRevealItem>
    );
}
