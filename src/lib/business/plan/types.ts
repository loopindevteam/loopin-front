export type PlanSource = 'subscription' | 'free_plan';

export type LimitUsageStatus =
    | 'ok'
    | 'warning'
    | 'at_limit'
    | 'exceeded'
    | 'unlimited'
    | 'not_included'
    | 'unknown';

export interface LimitUsageItem {
    code: import('./constants').PlanLimitCode;
    label: string;
    usage: number | null;
    max: number | null;
    disponible?: number | null;
    status: LimitUsageStatus;
}

export type PlanPromptVariant = 'basic' | 'info' | 'warning' | 'critical' | 'promo';

export interface PlanPrompt {
    id: string;
    priority: number;
    variant: PlanPromptVariant;
    title: string;
    body: string;
    badge?: string;
    cta?: { label: string; href: string };
    dismissible?: boolean;
}

export type PlanPromptSurface = 'banner' | 'strip' | 'inline';

export type PlanCtaState =
    | 'current'
    | 'included'
    | 'subscribe'
    | 'contact'
    | 'disabled'
    | 'coming_soon';

export interface PlanCtaResolution {
    state: PlanCtaState;
    label: string;
    disabled: boolean;
}
