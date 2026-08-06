/**
 * Estilos compartidos para chrome del panel (sidebar / strips).
 * Misma familia: radio md, tipografía sm, gap de icono consistente.
 */

export const PANEL_CONTROL_RADIUS = "rounded-[var(--lp-radius-md)]";

/** CTA de banners (publicación / plan): un solo shape, tono semántico. */
export const PANEL_STRIP_CTA_BASE = `inline-flex shrink-0 items-center justify-center gap-1.5 ${PANEL_CONTROL_RADIUS} px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-90 min-h-9`;

export type PanelStripCtaTone =
    | "neutral"
    | "info"
    | "warning"
    | "danger"
    | "success"
    | "inverse";

export const PANEL_STRIP_CTA_TONE: Record<PanelStripCtaTone, string> = {
    neutral: "bg-[var(--lp-color-text)] text-white",
    info: "bg-[var(--lp-color-info)] text-white",
    warning: "bg-[var(--lp-color-warning)] text-white",
    danger: "bg-[var(--lp-color-danger)] text-white",
    success: "bg-[var(--lp-color-success)] text-white",
    inverse: "bg-white text-[var(--violet)]",
};

export function panelStripCtaClass(tone: PanelStripCtaTone): string {
    return `${PANEL_STRIP_CTA_BASE} ${PANEL_STRIP_CTA_TONE[tone]}`;
}

/** Botones glass sobre --lp-gradient-brand (Configurar, Salir, Venta, Canje). */
export const PANEL_GLASS_BTN_BASE = `inline-flex items-center justify-center gap-2 ${PANEL_CONTROL_RADIUS} border backdrop-blur-sm transition-all duration-200 text-sm font-medium min-h-9 px-3 py-2`;

export type PanelGlassTone = "default" | "danger" | "quiet";

export const PANEL_GLASS_TONE: Record<PanelGlassTone, string> = {
    default: "bg-white/10 border-white/15 text-white hover:bg-white/20",
    quiet: "bg-white/10 border-white/15 text-white hover:bg-white/20",
    danger: "bg-[var(--lp-color-danger)]/25 border-white/15 text-white hover:bg-[var(--lp-color-danger)]/35",
};

export function panelGlassBtnClass(tone: PanelGlassTone = "default"): string {
    return `${PANEL_GLASS_BTN_BASE} ${PANEL_GLASS_TONE[tone]}`;
}

/** Botones de toolbar de tabla (CTA, Refrescar, paginación). */
export const PANEL_TOOLBAR_BTN_BASE = `inline-flex h-9 shrink-0 items-center justify-center gap-2 ${PANEL_CONTROL_RADIUS} px-3 sm:px-4 text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50`;

export type PanelToolbarBtnTone = "primary" | "quiet";

export const PANEL_TOOLBAR_BTN_TONE: Record<PanelToolbarBtnTone, string> = {
    primary:
        "border border-transparent bg-[var(--lp-color-action-primary)] text-[var(--lp-color-action-on-primary)] hover:bg-[var(--lp-color-action-primary-hover)]",
    quiet:
        "border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] text-[var(--lp-color-text)] hover:bg-[var(--lp-color-surface-subtle)]",
};

export function panelToolbarBtnClass(tone: PanelToolbarBtnTone = "primary"): string {
    return `${PANEL_TOOLBAR_BTN_BASE} ${PANEL_TOOLBAR_BTN_TONE[tone]}`;
}
