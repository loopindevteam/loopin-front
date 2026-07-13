'use client';

import type { ReactNode } from 'react';

export type EncargadoPageShellScroll = 'flow' | 'viewport';

interface EncargadoPageShellProps {
    children: ReactNode;
    /**
     * flow — crece con el contenido (tablas, listas).
     * viewport — ocupa el alto disponible del panel (dashboard, config).
     */
    scroll?: EncargadoPageShellScroll;
    className?: string;
}

const SHELL_STYLES: Record<EncargadoPageShellScroll, string> = {
    flow: 'flex w-full min-w-0 flex-col',
    viewport:
        'flex h-full min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden',
};

export default function EncargadoPageShell({
    children,
    scroll = 'flow',
    className = '',
}: EncargadoPageShellProps) {
    return (
        <div className={`${SHELL_STYLES[scroll]} ${className}`.trim()}>
            {children}
        </div>
    );
}
