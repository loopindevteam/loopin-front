import { ReactNode } from "react";

export type ModalShellSize = "sm" | "md";

interface ModalShellProps {
    children: ReactNode;
    isMounted: boolean;
    isClosing: boolean;
    handleClose: () => void;
    /** sm = confirm dialogs; md = forms / más contenido */
    size?: ModalShellSize;
}

const sizeMaxClass: Record<ModalShellSize, string> = {
    sm: "max-w-sm",
    md: "max-w-md",
};

export default function ModalShell({
    children,
    isMounted,
    isClosing,
    handleClose,
    size = "sm",
}: ModalShellProps) {
    const maxW = sizeMaxClass[size];
    const isVisible = isMounted && !isClosing;

    return (
        <div
            className={`fixed inset-0 z-[10000] flex items-center justify-center px-3 py-4 sm:p-4 backdrop-blur-sm bg-black/60 transition-opacity duration-300 ease-out ${
                isVisible ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
            onClick={handleClose}
            aria-hidden={!isVisible}
        >
            <div
                className={`relative bg-[var(--violet-50)] text-gray-800 rounded-2xl p-3 sm:p-5 w-full ${maxW} max-h-[min(85dvh,100dvh-2rem)] sm:max-h-[90dvh] overflow-y-auto overflow-x-hidden shadow-xl transition-all duration-300 ease-out ${
                    isVisible
                        ? "opacity-100 scale-100 translate-y-0"
                        : "opacity-0 scale-95 translate-y-4 sm:translate-y-8"
                }`}
                onClick={(e) => e.stopPropagation()}
            >
                {children}
            </div>
        </div>
    );
}
