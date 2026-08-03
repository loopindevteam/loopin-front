'use client';

import type { ReactNode, Ref } from 'react';

interface ModalScrimProps {
    onDismiss: () => void;
    dismissLabel?: string;
    containerClassName?: string;
    scrimClassName?: string;
    panelClassName?: string;
    /** Nombre accesible del panel (role="dialog" aria-label). */
    panelLabel?: string;
    /** Atado por el caller a useModalA11y para foco atrapado + Escape. */
    panelRef?: Ref<HTMLDivElement>;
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
    scrimClassName = 'bg-black/40',
    panelClassName = '',
    panelLabel,
    panelRef,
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
            <div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-label={panelLabel}
                tabIndex={-1}
                className={`relative z-10 ${panelClassName}`}
            >
                {children}
            </div>
        </div>
    );
}
