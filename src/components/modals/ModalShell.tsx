import { ReactNode } from "react";
import ModalScrim from "@/components/ui/a11y/ModalScrim";
import { useModalA11y } from "@/hooks/useModalA11y";

export type ModalShellSize = "sm" | "md" | "lg";

interface ModalShellProps {
    children: ReactNode;
    isMounted: boolean;
    isClosing: boolean;
    handleClose: () => void;
    /** sm = confirm dialogs; md = forms / más contenido; lg = detalle con grillas/imágenes */
    size?: ModalShellSize;
    /** Nombre accesible del modal (role="dialog" aria-label). */
    label?: string;
    /** false mientras una acción en curso no debe poder cancelarse con Escape. Default true. */
    closeOnEscape?: boolean;
}

const sizeMaxClass: Record<ModalShellSize, string> = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-2xl",
};

export default function ModalShell({
    children,
    isMounted,
    isClosing,
    handleClose,
    size = "sm",
    label = "Diálogo",
    closeOnEscape = true,
}: ModalShellProps) {
    const maxW = sizeMaxClass[size];
    const isVisible = isMounted && !isClosing;
    const { containerRef } = useModalA11y({
        isOpen: isMounted,
        onClose: handleClose,
        closeOnEscape,
    });

    return (
        <ModalScrim
            onDismiss={handleClose}
            panelLabel={label}
            panelRef={containerRef}
            scrimClassName="bg-[var(--lp-color-overlay)]"
            containerClassName={`fixed inset-0 z-[10000] flex items-center justify-center px-3 py-4 sm:p-4 transition-opacity duration-300 ease-out ${
                isVisible ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
            panelClassName={`relative bg-[var(--lp-color-surface-raised)] text-[var(--lp-color-text)] border border-[var(--lp-color-border)] rounded-[var(--lp-radius-lg)] p-3 sm:p-5 w-full ${maxW} max-h-[min(85dvh,100dvh-2rem)] sm:max-h-[90dvh] overflow-y-auto overflow-x-hidden shadow-[var(--lp-shadow-lg)] transition-all duration-300 ease-out ${
                isVisible
                    ? "opacity-100 scale-100 translate-y-0"
                    : "opacity-0 scale-95 translate-y-4 sm:translate-y-8"
            }`}
        >
            {children}
        </ModalScrim>
    );
}
