import React from "react";
import SpinnerLoader from "@/components/ui/SpinerLoader";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    /** Acción secundaria en modales violeta: borde fino, sin relleno llamativo (Cancelar / Volver). */
    variant?:
        | "primary"
        | "secondary"
        | "outline"
        | "danger"
        | "success"
        | "light"
        | "promocion"
        | "puntos"
        | "warning"
        | "link"
        | "glass"
        | "glass-danger"
        | "modalQuiet"
        | "cta"
        | "ghost";
    fullWidth?: boolean;
    rounded?: "sm" | "md" | "lg" | "xl" | "2xl" | "full";
    size?: "sm" | "md" | "lg";
    children: React.ReactNode;
    loading?: boolean;
    loadingLabel?: string;
    icon?: React.ComponentType<{ size?: number | string; className?: string; color?: string }>;
    iconPosition?: "left" | "right";
}

// DESIGN.md §10.1 documenta 5 variantes (primary/secondary/quiet/danger/
// icon-only); esta lista tiene 14 porque nunca se consolidó (CMP-01 del
// audit). No se renombra ni se colapsa acá — 26 call-sites dependen de
// estos nombres exactos y tocarlos sin poder verificar visualmente cada
// pantalla es más riesgo del que vale este paso. Mapeo de referencia para
// cuando se haga esa consolidación real (ver MIGRATION_MATRIX.md fila 2):
//   primary            → primary
//   secondary, outline  → secondary
//   ghost, link, modalQuiet → quiet
//   danger, glass-danger → danger
//   success, warning, promocion, puntos → variantes semánticas que
//     DESIGN.md no separa a nivel de Button (el estado va en Badge/Alert,
//     no en el color del botón) — candidatas a eliminarse, no a rebautizarse
//   light, glass, cta → decorativas de superficies específicas (auth,
//     landing); evaluar si son casos reales de "sobre superficie de marca"
//     (DESIGN.md permite variar el color de foco/hover ahí) o solo deuda.
const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
    primary:
        "bg-[var(--violet-200)] text-[var(--white)] border border-[var(--violet-200)] hover:bg-transparent hover:text-[var(--violet)]",
    secondary:
        // var(--gray) no estaba definida en ningún lado (ver commit CMP-09):
        // se completa con --gray-200/--gray-600 siguiendo el mismo patrón
        // que "primary" (superficie clara por default, tono más saturado
        // en el hover ghost).
        "bg-[var(--gray-200)] text-[var(--black)] border border-[var(--gray-200)] hover:bg-transparent hover:text-[var(--gray-600)]",
    outline:
        "bg-transparent text-[var(--violet)] border border-[var(--violet)] hover:bg-[var(--violet)] hover:text-[var(--white)]",
    // danger/success/warning/promocion/puntos/glass-danger usan la paleta
    // literal de Tailwind (red-500, green-500, ...), no las CSS vars
    // centralizadas de globals.css/tokens.generated.css (--error, --success,
    // --yellow-500) — a propósito, no por olvido: esos valores no coinciden
    // exactamente (ej. Tailwind red-500 #ef4444 vs --error #d41818), así
    // que swapearlos cambia el color real de esos botones en pantalla. Es
    // una decisión de color, no plomería — queda fuera de este paso.
    danger:
        "bg-red-500 text-white border border-red-500 hover:bg-transparent hover:text-red-500",
    success:
        "bg-green-500 text-white border border-green-500 hover:bg-transparent hover:text-green-500",
    light:
        "bg-[var(--violet-200)] text-[var(--violet-600)] border-[var(--violet-200)] hover:bg-white hover:text-[var(--violet)] hover:border-white",
    promocion:
        "bg-orange-600 text-white border border-transparent hover:bg-transparent hover:text-white hover:border-orange-600 transition-colors duration-300",
    puntos:
        "bg-green-600 text-white border border-transparent hover:bg-transparent hover:text-white hover:border-green-600 transition-colors duration-300",
    warning:
        "bg-yellow-500 text-white border border-yellow-500 hover:bg-transparent hover:text-yellow-500",
    link: "bg-transparent text-[var(--violet)] border border-transparent hover:bg-transparent hover:text-[var(--violet-100)]",
    glass: "bg-white/10 text-white border border-white/10 hover:bg-white/20 backdrop-blur-sm",
    "glass-danger":
        "bg-red-500/20 text-white border border-red-300/20 hover:bg-red-500/30 backdrop-blur-sm",
    modalQuiet:
        "bg-transparent font-normal text-white/75 border border-white/30 shadow-none hover:bg-white/[0.07] hover:border-white/45 hover:text-white",
    cta: "bg-gradient-to-r from-[var(--violet)] to-[var(--rose)] text-white border border-transparent hover:shadow-2xl hover:scale-105 font-semibold",
    ghost:
        "bg-transparent text-[var(--gray-600)] border-none shadow-none hover:font-bold hover:text-[var(--violet)] hover:bg-[var(--violet-50)] font-semibold",
};

// min-h-11 = 44px (target mínimo web/iOS), min-h-12 = 48px (target
// comfortable). "sm" reduce tipografía y padding horizontal, no el target
// táctil — DESIGN.md §10.1: "Small solo reduce la caja visual; el target
// conserva el mínimo de su plataforma" (ver también RSP-04 del audit,
// donde "sm" no llegaba a ningún mínimo).
const sizeClasses: Record<"sm" | "md" | "lg", string> = {
    sm: "text-sm px-3 py-1 min-h-11",
    md: "text-base px-4 py-2 min-h-11",
    lg: "text-lg px-6 py-3 min-h-12",
};

const roundedClasses: Record<"sm" | "md" | "lg" | "xl" | "2xl" | "full", string> = {
    sm: "rounded-sm",
    md: "rounded-md",
    lg: "rounded-lg",
    xl: "rounded-xl",
    "2xl": "rounded-2xl",
    full: "rounded-full",
};

const iconSizes: Record<"sm" | "md" | "lg", number> = {
    sm: 16,
    md: 20,
    lg: 24,
};

function ButtonSpinner({ light = true }: { light?: boolean }) {
    return (
        <SpinnerLoader
            size="h-4 w-4"
            color={light ? "text-white" : "text-[var(--violet)]"}
        />
    );
}

export default function Button({
    variant = "primary",
    fullWidth = false,
    rounded = "lg",
    size = "md",
    children,
    className = "",
    disabled = false,
    type = "button",
    loading = false,
    loadingLabel = "Procesando...",
    icon: Icon,
    iconPosition = "left",
    ...props
}: ButtonProps) {
    const iconSize = iconSizes[size];
    const isDisabled = disabled || loading;

    const classes = `
        lp-btn-focus transition-all duration-200 font-medium flex items-center justify-center gap-2
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${roundedClasses[rounded]}
        ${fullWidth ? "w-full" : ""}
        ${isDisabled ? "opacity-50 cursor-not-allowed pointer-events-none" : ""}
        ${className}
    `.trim();

    const content = loading ? (
        <div className="flex items-center justify-center gap-2">
            <ButtonSpinner light={variant !== "outline" && variant !== "ghost"} />
            <span>{loadingLabel}</span>
        </div>
    ) : (
        <>
            {Icon && iconPosition === "left" && <Icon size={iconSize} />}
            {children}
            {Icon && iconPosition === "right" && <Icon size={iconSize} />}
        </>
    );

    return (
        <button
            type={type}
            className={classes}
            disabled={isDisabled}
            aria-busy={loading}
            {...props}
        >
            {content}
        </button>
    );
}
