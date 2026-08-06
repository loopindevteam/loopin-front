import type { ReactNode } from "react";

export type StatusBadgeTone =
    | "neutral"
    | "solid"
    | "info"
    | "warning"
    | "danger"
    | "success"
    | "onBrand"
    | "onBrandInfo"
    | "onBrandWarning"
    | "onBrandDanger"
    | "onBrandSuccess";

const TONE_CLASSES: Record<StatusBadgeTone, string> = {
    neutral:
        "border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] text-[var(--lp-color-text-secondary)]",
    solid: "border-transparent bg-[var(--lp-color-text)] text-white",
    info: "border-[var(--lp-color-info-border)] bg-[var(--lp-color-info-surface)] text-[var(--lp-color-info)]",
    warning:
        "border-[var(--lp-color-warning-border)] bg-[var(--lp-color-warning-surface)] text-[var(--lp-color-warning)]",
    danger:
        "border-[var(--lp-color-danger-border)] bg-[var(--lp-color-danger-surface)] text-[var(--lp-color-danger)]",
    success:
        "border-[var(--lp-color-success-border)] bg-[var(--lp-color-success-surface)] text-[var(--lp-color-success)]",
    onBrand: "border-white/20 bg-white/15 text-white",
    onBrandInfo: "border-white/25 bg-white/15 text-white",
    onBrandWarning: "border-white/25 bg-white/15 text-white",
    onBrandDanger: "border-white/25 bg-[var(--lp-color-danger)]/30 text-white",
    onBrandSuccess: "border-white/25 bg-white/15 text-white",
};

type StatusBadgeProps = {
    children: ReactNode;
    tone?: StatusBadgeTone;
    className?: string;
};

/** Cápsula de estado compartida (plan, publicación, etc.). */
export function StatusBadge({
    children,
    tone = "neutral",
    className = "",
}: StatusBadgeProps) {
    return (
        <span
            className={`inline-flex shrink-0 items-center rounded-[var(--lp-radius-md)] border px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${TONE_CLASSES[tone]} ${className}`}
        >
            {children}
        </span>
    );
}
