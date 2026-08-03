"use client";

import type { ReactNode } from "react";

interface CredentialCardFaceProps {
    isVisible: boolean;
    /** Sentido de rotación al ocultarse: frente y dorso giran en sentidos
     * opuestos para que el flip se vea continuo (una cara sale mientras la
     * otra entra), no que las dos giren para el mismo lado. */
    hiddenRotation: "-180deg" | "180deg";
    className?: string;
    children: ReactNode;
}

/** Wrapper compartido por FrenteCard/DorsoCard: las dos caras de la
 * credencial física (flip 3D), fondo oscuro intencional (no es una
 * superficie neutra del design system, ver CredencialRest). */
export function CredentialCardFace({
    isVisible,
    hiddenRotation,
    className = "",
    children,
}: CredentialCardFaceProps) {
    return (
        <div
            className={`absolute inset-0 bg-gray-900 rounded-lg transition-all duration-500 ${
                isVisible ? "opacity-100 z-10" : "opacity-0 z-0"
            } ${className}`}
            style={{
                transform: isVisible ? "rotateY(0deg)" : `rotateY(${hiddenRotation})`,
                transformStyle: "preserve-3d",
                backfaceVisibility: "hidden",
            }}
        >
            {children}
        </div>
    );
}

interface CredentialCardFaceToggleProps {
    onToggle: () => void;
    isFlipping: boolean;
    label: string;
    children: ReactNode;
}

export function CredentialCardFaceToggle({
    onToggle,
    isFlipping,
    label,
    children,
}: CredentialCardFaceToggleProps) {
    return (
        <button
            type="button"
            onClick={onToggle}
            aria-label={label}
            disabled={isFlipping}
            className="hover:bg-white/10 p-2 rounded-full transition-colors"
            style={{ position: "relative", zIndex: 30 }}
        >
            {children}
        </button>
    );
}
