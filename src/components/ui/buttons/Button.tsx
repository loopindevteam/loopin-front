import React from "react";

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

const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
    primary:
        "bg-[var(--violet-200)] text-[var(--white)] border border-[var(--violet-200)] hover:bg-transparent hover:text-[var(--violet)]",
    secondary:
        "bg-[var(--gray)] text-[var(--black)] border border-[var(--gray)] hover:bg-transparent hover:text-[var(--gray)]",
    outline:
        "bg-transparent text-[var(--violet)] border border-[var(--violet)] hover:bg-[var(--violet)] hover:text-[var(--white)]",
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

const sizeClasses: Record<"sm" | "md" | "lg", string> = {
    sm: "text-sm px-3 py-1",
    md: "text-base px-4 py-2",
    lg: "text-lg px-6 py-3",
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
        <div
            className={`w-4 h-4 border-2 rounded-full animate-spin ${
                light
                    ? "border-white border-t-transparent"
                    : "border-[var(--violet)] border-t-transparent"
            }`}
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
        transition-all duration-200 font-medium flex items-center justify-center gap-2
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
            {...props}
        >
            {content}
        </button>
    );
}
