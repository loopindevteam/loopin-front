'use client';

import type { ReactNode } from 'react';

interface EncargadoPageBodyProps {
    children: ReactNode;
    className?: string;
}

/** Región scrollable dentro de un EncargadoPageShell con scroll="viewport". */
export default function EncargadoPageBody({
    children,
    className = '',
}: EncargadoPageBodyProps) {
    return (
        <div
            className={`min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto ${className}`.trim()}
        >
            {children}
        </div>
    );
}
