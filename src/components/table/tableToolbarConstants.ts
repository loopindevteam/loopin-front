/** Altura unificada de controles en toolbars de tabla (36px). */
export const TOOLBAR_CONTROL_HEIGHT = 'h-9';

export const TOOLBAR_CONTROL_INPUT_CLASS = `${TOOLBAR_CONTROL_HEIGHT} py-0`;

export const TOOLBAR_CONTROL_SELECT_CLASS = `${TOOLBAR_CONTROL_HEIGHT} py-0 text-sm leading-normal`;

export const TOOLBAR_TAB_BUTTON_CLASS =
    'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[var(--lp-radius-md)] px-3 sm:px-4 text-sm font-medium transition-colors whitespace-nowrap';

export const TOOLBAR_TAB_ACTIVE_CLASS =
    'bg-[var(--lp-color-action-primary)] text-[var(--lp-color-action-on-primary)]';

export const TOOLBAR_TAB_IDLE_CLASS =
    'bg-[var(--lp-color-surface-subtle)] text-[var(--lp-color-text-secondary)] hover:bg-[var(--lp-color-surface-selected)] hover:text-[var(--lp-color-text)]';

export const TOOLBAR_STAT_CHIP_CLASS =
    'inline-flex h-9 items-center gap-x-2 rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] px-3 text-xs text-[var(--lp-color-text-secondary)]';

/** @deprecated Preferí panelToolbarBtnClass — se mantiene por imports legacy. */
export const TOOLBAR_ACTION_BUTTON_CLASS =
    'inline-flex h-9 shrink-0 items-center justify-center gap-2 px-3 sm:px-4 py-0 text-sm';
