"use client";

import React from 'react';
import { Search } from 'lucide-react';
import { PANEL_CONTROL_RADIUS } from '@/lib/ui/panelChrome';
import { TOOLBAR_CONTROL_HEIGHT } from './tableToolbarConstants';
import { cn } from '@/utils/utils';

interface TableSearchInputProps {
    value: string;
    onChange: (value: string) => void;
    label?: string;
    placeholder?: string;
    className?: string;
}

export function TableSearchInput({
    value,
    onChange,
    label = 'Buscar',
    placeholder = 'Buscar...',
    className = 'w-full sm:min-w-[16rem] sm:flex-1 sm:max-w-md',
}: TableSearchInputProps) {
    return (
        <div className={className}>
            <div
                className={cn(
                    'flex w-full items-center gap-2 border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] px-2.5 transition-colors',
                    'focus-within:border-[var(--lp-color-action-primary)] focus-within:ring-2 focus-within:ring-[var(--lp-color-action-primary)]/20',
                    TOOLBAR_CONTROL_HEIGHT,
                    PANEL_CONTROL_RADIUS
                )}
            >
                <Search
                    size={16}
                    className="shrink-0 text-[var(--lp-color-text-secondary)]"
                    aria-hidden
                />
                <input
                    type="search"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    aria-label={label}
                    className="min-w-0 flex-1 border-none bg-transparent text-sm text-[var(--lp-color-text)] outline-none placeholder:text-[var(--lp-color-text-secondary)] placeholder:opacity-45"
                />
            </div>
        </div>
    );
}
