'use client';

import type { LucideIcon } from 'lucide-react';

export type AdminKpiItem = {
    id: string;
    label: string;
    value: string;
    hint?: string;
    icon?: LucideIcon;
    emphasis?: 'primary' | 'default';
};

type AdminKpiGridProps = {
    items: AdminKpiItem[];
};

export default function AdminKpiGrid({ items }: AdminKpiGridProps) {
    if (items.length === 0) return null;

    return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 md:gap-4">
            {items.map((item, index) => {
                const Icon = item.icon;
                const isPrimary = item.emphasis === 'primary' || index === 0;
                return (
                    <div
                        key={item.id}
                        className={
                            isPrimary
                                ? 'rounded-3xl bg-[var(--violet)] p-5 text-white shadow-xl'
                                : 'rounded-3xl border border-[var(--violet-0)] bg-white p-5 shadow-sm'
                        }
                    >
                        <p
                            className={`mb-2 flex items-center gap-2 text-sm font-medium ${
                                isPrimary ? 'text-white/90' : 'text-[var(--violet)]'
                            }`}
                        >
                            {Icon ? <Icon size={18} /> : null}
                            {item.label}
                        </p>
                        <p
                            className={`text-3xl font-black tracking-tight ${
                                isPrimary ? 'text-white' : 'text-gray-900'
                            }`}
                        >
                            {item.value}
                        </p>
                        {item.hint ? (
                            <p
                                className={`mt-2 text-xs font-medium ${
                                    isPrimary ? 'text-white/70' : 'text-gray-500'
                                }`}
                            >
                                {item.hint}
                            </p>
                        ) : null}
                    </div>
                );
            })}
        </div>
    );
}
