'use client';

import type { ReactNode } from 'react';
import EncargadoPageShell from './EncargadoPageShell';

interface EncargadoViewportPageProps {
    children: ReactNode;
    className?: string;
}

/** @deprecated Prefer EncargadoPageShell with scroll="viewport". */
export default function EncargadoViewportPage({
    children,
    className = '',
}: EncargadoViewportPageProps) {
    return (
        <EncargadoPageShell scroll="viewport" className={className}>
            {children}
        </EncargadoPageShell>
    );
}
