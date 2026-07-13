"use client";

import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { TOOLBAR_TAB_BUTTON_CLASS } from './tableToolbarConstants';

export interface TableViewTabOption<T extends string = string> {
    value: T;
    label: string;
    shortLabel?: string;
    icon?: LucideIcon;
    count?: number;
    title?: string;
    iconClassName?: string;
}

interface TableViewTabsProps<T extends string = string> {
    value: T;
    onChange: (value: T) => void;
    options: readonly TableViewTabOption<T>[];
    /** Si false, el count solo se muestra en el tab activo */
    showCountOnAll?: boolean;
}

export function TableViewTabs<T extends string = string>({
    value,
    onChange,
    options,
    showCountOnAll = true,
}: TableViewTabsProps<T>) {
    return (
        <>
            {options.map((option) => {
                const isActive = value === option.value;
                const Icon = option.icon;
                const showCount =
                    option.count !== undefined &&
                    (showCountOnAll || isActive);

                return (
                    <button
                        key={option.value}
                        type="button"
                        onClick={() => onChange(option.value)}
                        title={option.title ?? option.label}
                        aria-pressed={isActive}
                        className={`${TOOLBAR_TAB_BUTTON_CLASS} ${
                            isActive
                                ? 'bg-[var(--violet)] text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                        {Icon ? (
                            <Icon
                                className={`h-4 w-4 shrink-0 ${option.iconClassName ?? ''}`}
                                aria-hidden
                            />
                        ) : null}
                        <span className="hidden sm:inline">{option.label}</span>
                        <span className="sm:hidden">{option.shortLabel ?? option.label}</span>
                        {showCount ? (
                            <span className="text-xs tabular-nums">({option.count})</span>
                        ) : null}
                    </button>
                );
            })}
        </>
    );
}
