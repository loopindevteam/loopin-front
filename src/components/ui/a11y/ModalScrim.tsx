'use client';

import type { ReactNode } from 'react';

interface ModalScrimProps {
    onDismiss: () => void;
    dismissLabel?: string;
    containerClassName?: string;
    scrimClassName?: string;
    panelClassName?: string;
    children: ReactNode;
}

/**
 * Overlay modal accesible: scrim como `<button>` (foco, teclado, lectores de pantalla).
 * El panel queda encima del scrim; no hace falta stopPropagation.
 */
export default function ModalScrim({
    onDismiss,
    dismissLabel = 'Cerrar',
    containerClassName = '',
    scrimClassName = 'backdrop-blur-sm bg-black/60',
    panelClassName = '',
    children,
}: ModalScrimProps) {
    return (
        <div className={containerClassName}>
            <button
                type="button"
                aria-label={dismissLabel}
                className={`absolute inset-0 w-full h-full border-0 p-0 cursor-default ${scrimClassName}`}
                onClick={onDismiss}
            />
            <div className={`relative z-10 ${panelClassName}`}>{children}</div>
        </div>
    );
}
