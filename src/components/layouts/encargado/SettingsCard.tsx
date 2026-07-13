'use client';

import type { ReactNode } from 'react';

interface SettingsCardProps {
    title: string;
    subtitle?: string;
    icon: ReactNode;
    children: ReactNode;
    className?: string;
}

export default function SettingsCard({
    title,
    subtitle,
    icon,
    children,
    className = '',
}: SettingsCardProps) {
    return (
        <div className={`bg-white rounded-lg border border-gray-200 p-6 ${className}`}>
            <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-[var(--violet)] rounded-lg flex items-center justify-center shrink-0">
                    {icon}
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                    {subtitle ? (
                        <p className="text-sm text-gray-500">{subtitle}</p>
                    ) : null}
                </div>
            </div>
            {children}
        </div>
    );
}
