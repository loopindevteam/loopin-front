"use client";

import React from 'react';
import { PageRevealItem } from '@/components/ui/PageReveal';

interface TablePageShellProps {
    title: string;
    actions?: React.ReactNode;
    children?: React.ReactNode;
}

export function TablePageShell({ title, actions, children }: TablePageShellProps) {
    return (
        <PageRevealItem>
            <div className="rounded-t-[var(--lp-radius-md)] border border-b-0 border-[var(--lp-color-border)] bg-[var(--lp-color-surface)]">
                <div className="border-b border-[var(--lp-color-border)] p-4">
                    <div className="mb-3 flex items-center justify-between gap-4">
                        <h2 className="text-base font-semibold text-[var(--lp-color-text)] sm:text-lg">
                            {title}
                        </h2>
                        {actions ? (
                            <div className="flex shrink-0 items-center gap-2">{actions}</div>
                        ) : null}
                    </div>
                    {children}
                </div>
            </div>
        </PageRevealItem>
    );
}
