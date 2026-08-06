"use client";

import { useEffect, useRef } from "react";

const FOCUSABLE_SELECTOR =
    'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface UseModalA11yOptions {
    /** Foco atrapado + Escape solo corren mientras esto es true. */
    isOpen: boolean;
    onClose: () => void;
    /** false para confirmaciones donde Escape no debe cerrar (operación crítica en curso). */
    closeOnEscape?: boolean;
}

/**
 * Foco atrapado, Escape y devolución de foco para cualquier modal existente
 * — sin tocar su markup visual. CMP-07 del audit: 43 archivos de modal en
 * esta app, cada uno con su propio overlay, y ninguno gestionaba el foco
 * (DESIGN.md §10.10). Reescribir los 43 a un shell visual único no es
 * seguro sin poder verificar cada pantalla; este hook es la forma de dar
 * el mismo contrato de accesibilidad a todos sin arriesgar su layout.
 *
 * Uso: atar `containerRef` al panel del modal (no al overlay/backdrop) y
 * agregar `role="dialog"` + `aria-modal="true"` a mano en ese mismo
 * elemento — el hook no inyecta esos atributos porque el JSX del panel ya
 * existe en cada componente, no hace falta duplicar el nodo.
 *
 * El focus inicial corre solo al abrir (`isOpen` → true). `onClose` /
 * `closeOnEscape` van en refs para que un re-render del padre (p. ej. tipeo
 * en un input) no reinicie el effect y robe el foco al primer botón.
 */
export function useModalA11y({ isOpen, onClose, closeOnEscape = true }: UseModalA11yOptions) {
    const containerRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLElement | null>(null);
    const onCloseRef = useRef(onClose);
    const closeOnEscapeRef = useRef(closeOnEscape);

    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    useEffect(() => {
        closeOnEscapeRef.current = closeOnEscape;
    }, [closeOnEscape]);

    useEffect(() => {
        if (!isOpen) return;

        triggerRef.current = document.activeElement as HTMLElement | null;
        const container = containerRef.current;
        if (!container) return;

        const initialFocusable = container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
        (initialFocusable[0] ?? container).focus?.();

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                if (!closeOnEscapeRef.current) return;
                event.preventDefault();
                onCloseRef.current();
                return;
            }

            if (event.key !== "Tab" || !container) return;

            const nodes = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
            if (nodes.length === 0) return;

            const first = nodes[0];
            const last = nodes[nodes.length - 1];

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }

        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            triggerRef.current?.focus?.();
        };
    }, [isOpen]);

    return { containerRef };
}
