"use client";

import React from 'react';
import { TOOLBAR_CONTROL_HEIGHT, TOOLBAR_STAT_CHIP_CLASS } from './tableToolbarConstants';

export interface TableStatItem {
    label: string;
    shortLabel?: string;
    value: number;
}

interface TableStatChipsProps {
    items: TableStatItem[];
    /** Una sola píldora compacta en lugar de chips sueltos */
    compact?: boolean;
}

export function TableStatChips({ items, compact = true }: TableStatChipsProps) {
    if (items.length === 0) return null;

    if (compact) {
        return (
            <div
                className={TOOLBAR_STAT_CHIP_CLASS}
                aria-label="Resumen de totales"
            >
                {items.map((item, index) => (
                    <React.Fragment key={item.label}>
                        {index > 0 ? (
                            <span
                                className="hidden text-[var(--lp-color-border)] sm:inline"
                                aria-hidden
                            >
                                ·
                            </span>
                        ) : null}
                        <span className="inline-flex items-center gap-1">
                            <span className="text-[var(--lp-color-text-secondary)]">
                                <span className="sm:hidden">{item.shortLabel ?? item.label}</span>
                                <span className="hidden sm:inline">{item.label}</span>
                            </span>
                            <span className="font-semibold tabular-nums text-[var(--lp-color-text)]">
                                {item.value}
                            </span>
                        </span>
                    </React.Fragment>
                ))}
            </div>
        );
    }

    return (
        <div className="flex flex-wrap items-center gap-2">
            {items.map((item) => (
                <span
                    key={item.label}
                    className={`inline-flex ${TOOLBAR_CONTROL_HEIGHT} items-center gap-1 rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] px-2.5 text-xs text-[var(--lp-color-text-secondary)]`}
                >
                    <span>{item.shortLabel ?? item.label}</span>
                    <span className="font-semibold tabular-nums text-[var(--lp-color-text)]">
                        {item.value}
                    </span>
                </span>
            ))}
        </div>
    );
}
