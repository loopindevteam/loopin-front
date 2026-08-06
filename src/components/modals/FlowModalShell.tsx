"use client";

import type { ReactNode } from "react";
import { X } from "lucide-react";
import ModalScrim from "@/components/ui/a11y/ModalScrim";
import { useModalA11y } from "@/hooks/useModalA11y";
import { StatusBadge, type StatusBadgeTone } from "@/components/ui/StatusBadge";
import { PANEL_CONTROL_RADIUS } from "@/lib/ui/panelChrome";
import { cn } from "@/utils/utils";

/** Misma caja en todos los pasos del flujo (cupones, etc.). */
export const FLOW_MODAL_PANEL_CLASS =
    "relative z-10 flex w-full max-w-2xl flex-col overflow-hidden rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-raised)] text-[var(--lp-color-text)] shadow-[var(--lp-shadow-lg)]";

/** Pasos con form/lista: altura fija. */
export const FLOW_MODAL_PANEL_SIZE_DEFAULT = "h-[min(88dvh,42rem)]";

/** Pasos de elección: altura al contenido (con tope). */
export const FLOW_MODAL_PANEL_SIZE_CONTENT = "h-auto max-h-[min(88dvh,42rem)]";

export type FlowAccentTone = "brand" | "reward" | "success" | "warning";

const HEADER_ICON_TONE: Record<FlowAccentTone, string> = {
    brand:
        "border-[var(--lp-brand-200)] bg-[var(--lp-color-action-secondary)] text-[var(--lp-color-action-primary)]",
    reward:
        "border-[var(--lp-color-reward-border)] bg-[var(--lp-color-reward-surface)] text-[var(--lp-color-reward)]",
    success:
        "border-[var(--lp-color-success-border)] bg-[var(--lp-color-success-surface)] text-[var(--lp-color-success)]",
    warning:
        "border-[var(--lp-color-warning-border)] bg-[var(--lp-color-warning-surface)] text-[var(--lp-color-warning)]",
};

const STEP_BADGE_TONE: Record<FlowAccentTone, StatusBadgeTone> = {
    brand: "info",
    reward: "warning",
    success: "success",
    warning: "warning",
};

const CHOICE_TONE: Record<
    FlowAccentTone,
    { card: string; icon: string; hint: string; cta: string; ring: string }
> = {
    brand: {
        card: "border-[var(--lp-brand-200)] bg-[var(--lp-color-action-secondary)] hover:border-[var(--lp-color-action-primary)] hover:bg-[var(--lp-brand-100)]",
        icon: "border-[var(--lp-brand-200)] bg-[var(--lp-color-surface-raised)] text-[var(--lp-color-action-primary)]",
        hint: "border-[var(--lp-brand-200)] text-[var(--lp-color-action-on-secondary)]",
        cta: "border-transparent bg-[var(--lp-color-action-primary)] text-[var(--lp-color-action-on-primary)] hover:bg-[var(--lp-color-action-primary-hover)]",
        ring: "focus-visible:ring-[var(--lp-color-action-primary)]/30",
    },
    reward: {
        card: "border-[var(--lp-color-reward-border)] bg-[var(--lp-color-reward-surface)] hover:border-[var(--lp-coral-300)] hover:bg-[var(--lp-coral-100)]",
        icon: "border-[var(--lp-color-reward-border)] bg-[var(--lp-color-surface-raised)] text-[var(--lp-color-reward)]",
        hint: "border-[var(--lp-color-reward-border)] text-[var(--lp-color-reward)]",
        cta: "border-transparent bg-[var(--lp-color-reward)] text-white hover:bg-[var(--lp-color-reward-strong)]",
        ring: "focus-visible:ring-[var(--lp-color-reward)]/30",
    },
    success: {
        card: "border-[var(--lp-color-success-border)] bg-[var(--lp-color-success-surface)] hover:border-[var(--lp-green-100)] hover:bg-[var(--lp-green-100)]",
        icon: "border-[var(--lp-color-success-border)] bg-[var(--lp-color-surface-raised)] text-[var(--lp-color-success)]",
        hint: "border-[var(--lp-color-success-border)] text-[var(--lp-color-success-strong)]",
        cta: "border-transparent bg-[var(--lp-color-success)] text-white hover:bg-[var(--lp-color-success-strong)]",
        ring: "focus-visible:ring-[var(--lp-color-success)]/30",
    },
    warning: {
        card: "border-[var(--lp-color-warning-border)] bg-[var(--lp-color-warning-surface)] hover:border-[var(--lp-amber-100)] hover:bg-[var(--lp-amber-100)]/70",
        icon: "border-[var(--lp-color-warning-border)] bg-[var(--lp-color-surface-raised)] text-[var(--lp-color-warning)]",
        hint: "border-[var(--lp-color-warning-border)] text-[var(--lp-color-warning)]",
        cta: "border-transparent bg-[var(--lp-color-warning)] text-white hover:opacity-90",
        ring: "focus-visible:ring-[var(--lp-color-warning)]/30",
    },
};

interface FlowModalShellProps {
    isMounted: boolean;
    isClosing: boolean;
    onClose: () => void;
    label: string;
    children: ReactNode;
    closeOnEscape?: boolean;
    /** z-index del overlay (default alto para flujos). */
    zClass?: string;
    /**
     * `default`: altura fija (forms / listas).
     * `content`: altura al contenido (pasos de elección).
     */
    size?: "default" | "content";
}

export function FlowModalShell({
    isMounted,
    isClosing,
    onClose,
    label,
    children,
    closeOnEscape = true,
    zClass = "z-[10000]",
    size = "default",
}: FlowModalShellProps) {
    const isVisible = isMounted && !isClosing;
    const { containerRef } = useModalA11y({
        isOpen: isMounted,
        onClose,
        closeOnEscape,
    });

    if (!isMounted) return null;

    return (
        <ModalScrim
            onDismiss={onClose}
            panelLabel={label}
            panelRef={containerRef}
            scrimClassName="bg-[var(--lp-color-overlay)]"
            containerClassName={cn(
                "fixed inset-0 flex items-center justify-center px-3 py-4 sm:p-4 transition-opacity duration-300 ease-out",
                zClass,
                isVisible ? "opacity-100" : "opacity-0 pointer-events-none"
            )}
            panelClassName={cn(
                FLOW_MODAL_PANEL_CLASS,
                size === "content"
                    ? FLOW_MODAL_PANEL_SIZE_CONTENT
                    : FLOW_MODAL_PANEL_SIZE_DEFAULT,
                "transition-all duration-300 ease-out",
                isVisible
                    ? "opacity-100 scale-100 translate-y-0"
                    : "opacity-0 scale-95 translate-y-4 sm:translate-y-8"
            )}
        >
            {children}
        </ModalScrim>
    );
}

interface FlowModalHeaderProps {
    step?: string;
    title: string;
    subtitle?: ReactNode;
    icon?: ReactNode;
    /** Tinte del icono + badge del paso (default brand). */
    accent?: FlowAccentTone;
    onClose: () => void;
    closeDisabled?: boolean;
    trailing?: ReactNode;
}

export function FlowModalHeader({
    step,
    title,
    subtitle,
    icon,
    accent = "brand",
    onClose,
    closeDisabled,
    trailing,
}: FlowModalHeaderProps) {
    return (
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[var(--lp-brand-100)] bg-[var(--lp-color-action-secondary)]/50 px-4 py-3.5 sm:px-5">
            <div className="flex min-w-0 items-start gap-3">
                {icon ? (
                    <div
                        className={cn(
                            "flex size-9 shrink-0 items-center justify-center border",
                            HEADER_ICON_TONE[accent],
                            PANEL_CONTROL_RADIUS
                        )}
                    >
                        {icon}
                    </div>
                ) : null}
                <div className="min-w-0">
                    {step ? (
                        <StatusBadge tone={STEP_BADGE_TONE[accent]}>{step}</StatusBadge>
                    ) : null}
                    <h2
                        className={cn(
                            "text-lg font-semibold tracking-tight text-[var(--lp-color-text)] sm:text-xl",
                            step ? "mt-1" : ""
                        )}
                    >
                        {title}
                    </h2>
                    {subtitle ? (
                        <div className="mt-1 text-sm text-[var(--lp-color-text-secondary)]">
                            {subtitle}
                        </div>
                    ) : null}
                    {trailing}
                </div>
            </div>
            <button
                type="button"
                aria-label="Cerrar"
                disabled={closeDisabled}
                onClick={onClose}
                className={cn(
                    "flex size-9 shrink-0 items-center justify-center text-[var(--lp-color-text-secondary)] transition-colors hover:bg-[var(--lp-color-surface-raised)] hover:text-[var(--lp-color-text)] disabled:opacity-40",
                    PANEL_CONTROL_RADIUS
                )}
            >
                <X className="size-5" strokeWidth={2} />
            </button>
        </div>
    );
}

interface FlowModalBodyProps {
    children: ReactNode;
    className?: string;
}

/** Área scrolleable entre header y footer. */
export function FlowModalBody({ children, className }: FlowModalBodyProps) {
    return (
        <div className={cn("min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5", className)}>
            {children}
        </div>
    );
}

interface FlowModalFooterProps {
    children: ReactNode;
    className?: string;
}

export function FlowModalFooter({ children, className }: FlowModalFooterProps) {
    return (
        <div
            className={cn(
                "flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)]/60 px-4 py-3 sm:px-5",
                className
            )}
        >
            {children}
        </div>
    );
}

interface FlowChoiceCardProps {
    icon: ReactNode;
    title: string;
    description: string;
    hint?: string;
    onClick: () => void;
    ctaLabel?: string;
    tone?: FlowAccentTone;
}

export function FlowChoiceCard({
    icon,
    title,
    description,
    hint,
    onClick,
    ctaLabel = "Seleccionar",
    tone = "brand",
}: FlowChoiceCardProps) {
    const styles = CHOICE_TONE[tone];

    return (
        <button
            type="button"
            onClick={onClick}
            className={cn(
                "flex w-full flex-col gap-2.5 border p-3.5 text-left transition-colors sm:p-4",
                "focus-visible:outline-none focus-visible:ring-2",
                styles.card,
                styles.ring,
                PANEL_CONTROL_RADIUS
            )}
        >
            <div className="flex items-start gap-3">
                <div
                    className={cn(
                        "flex size-10 shrink-0 items-center justify-center border",
                        styles.icon,
                        PANEL_CONTROL_RADIUS
                    )}
                >
                    {icon}
                </div>
                <div className="min-w-0 space-y-1">
                    <h3 className="text-base font-semibold leading-snug text-[var(--lp-color-text)]">
                        {title}
                    </h3>
                    <p className="text-sm leading-snug text-[var(--lp-color-text-secondary)]">
                        {description}
                    </p>
                </div>
            </div>
            {hint ? (
                <p className={cn("border-t pt-2.5 text-xs font-medium leading-snug", styles.hint)}>
                    {hint}
                </p>
            ) : null}
            <span
                className={cn(
                    PANEL_CONTROL_RADIUS,
                    "inline-flex h-9 w-full items-center justify-center gap-2 border px-3 text-sm font-medium transition-colors",
                    styles.cta
                )}
            >
                {ctaLabel}
            </span>
        </button>
    );
}

interface FlowInfoCalloutProps {
    title?: string;
    children: ReactNode;
    tone?: "info" | "brand" | "success";
}

export function FlowInfoCallout({
    title,
    children,
    tone = "info",
}: FlowInfoCalloutProps) {
    return (
        <div
            className={cn(
                "border p-3.5 text-sm",
                tone === "info" &&
                    "border-[var(--lp-color-info-border)] bg-[var(--lp-color-info-surface)]",
                tone === "brand" &&
                    "border-[var(--lp-brand-200)] bg-[var(--lp-color-action-secondary)]",
                tone === "success" &&
                    "border-[var(--lp-color-success-border)] bg-[var(--lp-color-success-surface)]",
                PANEL_CONTROL_RADIUS
            )}
        >
            {title ? (
                <p className="mb-1.5 font-semibold text-[var(--lp-color-text)]">{title}</p>
            ) : null}
            <div className="text-[var(--lp-color-text-secondary)]">{children}</div>
        </div>
    );
}
