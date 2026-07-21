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
            className={`min-h-0 min-w-0 flex-1 overflow-y-auto px-1 ${className}`.trim()}
        >
            {children}
        </div>
    );
}
