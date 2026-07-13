'use client';

import {
    useCallback,
    useEffect,
    useId,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import { Info, X } from 'lucide-react';

export interface InfoPopupButtonProps {
    title: string;
    children: ReactNode;
    /** Etiqueta accesible del botón disparador */
    triggerLabel?: string;
    className?: string;
    /** Alineación del panel respecto al ícono */
    align?: 'start' | 'end';
}

export default function InfoPopupButton({
    title,
    children,
    triggerLabel = 'Más información',
    className = '',
    align = 'end',
}: InfoPopupButtonProps) {
    const [open, setOpen] = useState(false);
    const titleId = useId();
    const containerRef = useRef<HTMLDivElement>(null);

    const close = useCallback(() => setOpen(false), []);

    useEffect(() => {
        if (!open) return;

        const onPointerDown = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                close();
            }
        };

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') close();
        };

        document.addEventListener('mousedown', onPointerDown);
        window.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('mousedown', onPointerDown);
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [open, close]);

    const panelAlignClass = align === 'start' ? 'left-0' : 'right-0';

    return (
        <div ref={containerRef} className={`relative inline-flex ${className}`}>
            <button
                type="button"
                aria-label={triggerLabel}
                aria-haspopup="dialog"
                aria-expanded={open}
                onClick={() => setOpen((value) => !value)}
                className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-[var(--violet-100)] text-[var(--violet)] hover:bg-[var(--violet-50)] hover:border-[var(--violet-200)] transition-colors shrink-0"
            >
                <Info className="w-4 h-4" aria-hidden />
            </button>

            {open ? (
                <div
                    role="dialog"
                    aria-modal="false"
                    aria-labelledby={titleId}
                    className={`absolute top-full ${panelAlignClass} z-50 mt-2 w-64 rounded-lg border border-gray-200 bg-white shadow-lg`}
                >
                    <div className="flex items-start justify-between gap-2 px-3 py-2.5 border-b border-gray-100">
                        <h4
                            id={titleId}
                            className="text-sm font-semibold text-[var(--violet)] leading-snug"
                        >
                            {title}
                        </h4>
                        <button
                            type="button"
                            aria-label="Cerrar"
                            onClick={close}
                            className="p-0.5 rounded text-gray-400 hover:bg-gray-100 hover:text-gray-600 shrink-0"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    </div>
                    <div className="px-3 py-2.5 text-sm text-gray-600">{children}</div>
                </div>
            ) : null}
        </div>
    );
}
