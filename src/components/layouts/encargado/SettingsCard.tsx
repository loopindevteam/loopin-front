'use client';

import type { ReactNode } from 'react';

interface SettingsCardProps {
    title: string;
    subtitle?: string;
    icon: ReactNode;
    /** Acción opcional a la derecha del header (ej. botón de info/ayuda). */
    headerAction?: ReactNode;
    children: ReactNode;
    className?: string;
}

export default function SettingsCard({
    title,
    subtitle,
    icon,
    headerAction,
    children,
    className = '',
}: SettingsCardProps) {
    return (
        <div className={`bg-[var(--lp-color-surface)] rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] p-6 ${className}`}>
            <div className={`flex gap-3 mb-4 ${headerAction ? 'items-start justify-between' : 'items-center'}`}>
                <div className="flex min-w-0 items-center space-x-3">
                    <div className="w-10 h-10 bg-[var(--violet)] rounded-lg flex items-center justify-center shrink-0">
                        {icon}
                    </div>
                    <div className="min-w-0">
                        <h3 className="text-lg font-semibold text-[var(--lp-color-text)]">{title}</h3>
                        {subtitle ? (
                            <p className="text-sm text-[var(--lp-color-text-secondary)]">{subtitle}</p>
                        ) : null}
                    </div>
                </div>
                {headerAction}
            </div>
            {children}
        </div>
    );
}
