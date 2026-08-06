"use client";

import React from "react";
import {
    PANEL_CONTROL_RADIUS,
    PANEL_GLASS_TONE,
    type PanelGlassTone,
} from "@/lib/ui/panelChrome";

interface GlassmorphismButtonProps {
    icon?: React.ReactNode | string;
    label: string;
    onClick?: () => void;
    className?: string;
    disabled?: boolean;
    size?: "sm" | "md" | "lg";
    /** Semántica visual; el shell es siempre la misma familia glass. */
    variant?: "default" | "success" | "warning" | "danger" | "info";
}

const SIZE_PAD = {
    sm: "p-2.5 gap-1",
    md: "p-3 gap-1.5",
    lg: "p-4 gap-2",
} as const;

const LABEL_SIZE = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-base",
} as const;

function toneFromVariant(
    variant: NonNullable<GlassmorphismButtonProps["variant"]>,
): PanelGlassTone {
    if (variant === "danger") return "danger";
    return "default";
}

/**
 * Acción rápida sobre brand (Venta / Canje).
 * Misma familia que Configurar/Salir: glass + --lp-radius-md.
 */
export const GlassmorphismButton: React.FC<GlassmorphismButtonProps> = ({
    icon = "+",
    label,
    onClick,
    className = "",
    disabled = false,
    size = "md",
    variant = "default",
}) => {
    const tone = toneFromVariant(variant);

    return (
        <button
            type="button"
            disabled={disabled}
            onClick={onClick}
            className={`
                flex w-full flex-col items-center justify-center
                ${SIZE_PAD[size]}
                ${PANEL_CONTROL_RADIUS}
                ${PANEL_GLASS_TONE[tone]}
                border backdrop-blur-sm
                transition-all duration-200
                ${disabled ? "cursor-not-allowed opacity-50" : "hover:scale-[1.02]"}
                ${className}
            `}
        >
            <div className="flex items-center justify-center text-white/90 opacity-90">
                {icon}
            </div>
            <div className={`${LABEL_SIZE[size]} font-semibold leading-none text-white`}>
                {label}
            </div>
        </button>
    );
};
