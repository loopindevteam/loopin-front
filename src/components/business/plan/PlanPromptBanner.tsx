'use client';

import Link from 'next/link';
import { ArrowRight, X } from 'lucide-react';
import type { PlanPrompt } from '@/lib/business/plan';
import { StatusBadge, type StatusBadgeTone } from '@/components/ui/StatusBadge';
import { panelStripCtaClass, type PanelStripCtaTone } from '@/lib/ui/panelChrome';

const VARIANT_STYLES: Record<PlanPrompt['variant'], string> = {
    basic: 'bg-[var(--lp-color-surface-subtle)] border-b border-[var(--lp-color-border)] text-[var(--lp-color-text)]',
    info: 'bg-[var(--lp-color-info-surface)] border-b border-[var(--lp-color-info-border)] text-[var(--lp-color-info)]',
    warning: 'bg-[var(--lp-color-warning-surface)] border-b border-[var(--lp-color-warning-border)] text-[var(--lp-color-warning)]',
    critical: 'bg-[var(--lp-color-danger-surface)] border-b border-[var(--lp-color-danger-border)] text-[var(--lp-color-danger)]',
    promo: 'border-b border-white/10 text-white',
};

const CHIP_VARIANT_STYLES: Record<PlanPrompt['variant'], string> = {
    basic: 'border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] text-[var(--lp-color-text-secondary)]',
    info: 'border-[var(--lp-color-info-border)] bg-[var(--lp-color-info-surface)] text-[var(--lp-color-info)]',
    warning: 'border-[var(--lp-color-warning-border)] bg-[var(--lp-color-warning-surface)] text-[var(--lp-color-warning)]',
    critical: 'border-[var(--lp-color-danger-border)] bg-[var(--lp-color-danger-surface)] text-[var(--lp-color-danger)]',
    promo: 'border-[var(--violet)] bg-[var(--violet-200)] text-[var(--violet)]',
};

const BADGE_TONE: Record<PlanPrompt['variant'], StatusBadgeTone> = {
    basic: 'solid',
    info: 'info',
    warning: 'warning',
    critical: 'danger',
    promo: 'onBrand',
};

const CTA_TONE: Record<PlanPrompt['variant'], PanelStripCtaTone> = {
    basic: 'neutral',
    info: 'info',
    warning: 'warning',
    critical: 'danger',
    promo: 'inverse',
};

interface PlanPromptBannerProps {
    prompt: PlanPrompt;
    onDismiss?: (promptId: string) => void;
    layout?: 'navbar' | 'card' | 'chip';
    compact?: boolean;
}

export default function PlanPromptBanner({
    prompt,
    onDismiss,
    layout = 'card',
    compact = false,
}: PlanPromptBannerProps) {
    const isNavbar = layout === 'navbar';
    const isChip = layout === 'chip';
    const showBody = !compact && !isChip && (!isNavbar || prompt.variant !== 'basic');

    if (isNavbar) {
        return (
            <div
                className={`flex min-h-[var(--plan-banner-h,3rem)] w-full items-center justify-between gap-3 px-[var(--encargado-gutter)] py-2 ${VARIANT_STYLES[prompt.variant]}`}
                style={
                    prompt.variant === 'promo'
                        ? { background: 'var(--lp-gradient-brand)' }
                        : undefined
                }
                role="status"
            >
                <div className="flex min-w-0 flex-1 items-center gap-4">
                    {prompt.badge ? (
                        <StatusBadge tone={BADGE_TONE[prompt.variant]} className="mr-0.5">
                            {prompt.badge}
                        </StatusBadge>
                    ) : null}
                    <div className="min-w-0">
                        {prompt.badge ? (
                            <p className="truncate text-sm opacity-90 md:text-base">{prompt.body}</p>
                        ) : (
                            <>
                                <p className="truncate text-sm font-semibold md:text-base">
                                    {prompt.title}
                                    <span className="hidden font-normal opacity-90 lg:inline">
                                        {' — '}
                                        {prompt.body}
                                    </span>
                                </p>
                                <p className="truncate text-xs opacity-80 lg:hidden">{prompt.body}</p>
                            </>
                        )}
                    </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                    {prompt.cta ? (
                        <Link
                            href={prompt.cta.href}
                            className={panelStripCtaClass(CTA_TONE[prompt.variant])}
                        >
                            <span className="hidden sm:inline">{prompt.cta.label}</span>
                            <span className="sm:hidden">Planes</span>
                            <ArrowRight size={14} aria-hidden />
                        </Link>
                    ) : null}
                    {prompt.dismissible && onDismiss ? (
                        <button
                            type="button"
                            aria-label="Cerrar aviso"
                            onClick={() => onDismiss(prompt.id)}
                            className="rounded-[var(--lp-radius-md)] p-1.5 hover:opacity-80"
                        >
                            <X size={16} />
                        </button>
                    ) : null}
                </div>
            </div>
        );
    }

    if (isChip) {
        const isPromo = prompt.variant === 'promo';
        return (
            <div
                className={`inline-flex max-w-full items-center gap-2 rounded-[var(--lp-radius-md)] border px-3 py-1.5 text-sm ${CHIP_VARIANT_STYLES[prompt.variant]}`}
                role="status"
            >
                <span className="min-w-0 truncate font-medium">{prompt.title}</span>
                {prompt.cta ? (
                    <Link
                        href={prompt.cta.href}
                        className={`shrink-0 font-semibold underline underline-offset-2 ${
                            isPromo ? 'text-[var(--violet)]' : ''
                        }`}
                    >
                        {prompt.cta.label}
                    </Link>
                ) : null}
                {prompt.dismissible && onDismiss ? (
                    <button
                        type="button"
                        aria-label="Cerrar aviso"
                        onClick={() => onDismiss(prompt.id)}
                        className={`shrink-0 rounded-[var(--lp-radius-md)] p-0.5 hover:opacity-80 ${
                            isPromo ? 'text-[var(--violet)]' : ''
                        }`}
                    >
                        <X size={14} />
                    </button>
                ) : null}
            </div>
        );
    }

    const isPromo = prompt.variant === 'promo';

    return (
        <div
            className={`flex items-start justify-between gap-3 rounded-[var(--lp-radius-md)] border ${
                compact ? 'px-3 py-2' : 'px-4 py-3'
            } ${VARIANT_STYLES[prompt.variant]}`}
            style={
                isPromo ? { background: 'var(--lp-gradient-brand)' } : undefined
            }
            role="status"
        >
            <div className="min-w-0 flex-1">
                <p className={`font-medium ${compact ? 'text-sm' : ''}`}>{prompt.title}</p>
                {showBody ? (
                    <p className={`mt-0.5 text-sm ${isPromo ? 'text-white/90' : 'opacity-90'}`}>
                        {prompt.body}
                    </p>
                ) : null}
                {prompt.cta ? (
                    <Link
                        href={prompt.cta.href}
                        className={`mt-2 inline-flex items-center gap-1.5 ${panelStripCtaClass(CTA_TONE[prompt.variant])}`}
                    >
                        {prompt.cta.label}
                        <ArrowRight size={14} aria-hidden />
                    </Link>
                ) : null}
            </div>
            {prompt.dismissible && onDismiss ? (
                <button
                    type="button"
                    aria-label="Cerrar aviso"
                    onClick={() => onDismiss(prompt.id)}
                    className={`shrink-0 rounded-[var(--lp-radius-md)] p-1.5 hover:opacity-80 ${
                        isPromo ? 'text-white' : ''
                    }`}
                >
                    <X size={16} />
                </button>
            ) : null}
        </div>
    );
}
