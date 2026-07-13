"use client";

import React from 'react';

interface TablePageShellProps {
    title: string;
    actions?: React.ReactNode;
    children?: React.ReactNode;
}

export function TablePageShell({ title, actions, children }: TablePageShellProps) {
    return (
        <div className="bg-white rounded-t-lg border border-gray-200 border-b-0">
            <div className="p-4 border-b border-gray-200">
                <div className="mb-3 flex items-center justify-between gap-4">
                    <h2 className="text-base sm:text-lg font-semibold text-[var(--violet)]">
                        {title}
                    </h2>
                    {actions ? (
                        <div className="flex shrink-0 items-center gap-2">{actions}</div>
                    ) : null}
                </div>
                {children}
            </div>
        </div>
    );
}
