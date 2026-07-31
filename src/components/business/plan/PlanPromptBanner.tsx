'use client';

import Link from 'next/link';
import { ArrowRight, X } from 'lucide-react';
import type { PlanPrompt } from '@/lib/business/plan';

const VARIANT_STYLES: Record<PlanPrompt['variant'], string> = {
    basic: 'bg-gradient-to-r from-[var(--gray-100)] to-[var(--white-100)] border-b border-[var(--gray-200)] text-[var(--gray-700)]',
    info: 'bg-[var(--info-50)] border-b border-[var(--info-400)] text-[var(--info-800)]',
    warning: 'bg-[var(--warning-100)] border-b border-[var(--warning-400)] text-[var(--warning-800)]',
    critical: 'bg-[var(--error-100)] border-b border-[var(--error-400)] text-[var(--error-800)]',
    promo: 'bg-gradient-to-r from-[var(--violet)] to-[var(--violet-200)] border-b border-[var(--violet)] text-white',
};

const CHIP_VARIANT_STYLES: Record<PlanPrompt['variant'], string> = {
    basic: 'border-[var(--gray-200)] bg-[var(--gray-100)] text-[var(--gray-700)]',
    info: 'border-[var(--info-400)] bg-[var(--info-50)] text-[var(--info-800)]',
    warning: 'border-amber-200 bg-amber-50 text-amber-900',
    critical: 'border-red-200 bg-red-50 text-red-800',
    promo: 'border-[var(--violet)] bg-[var(--violet-200)] text-[var(--violet)]',
};

const BADGE_STYLES: Record<PlanPrompt['variant'], string> = {
    basic: 'bg-[var(--gray-600)] text-white',
    info: 'bg-[var(--info-400)] text-white',
    warning: 'bg-[var(--rose)] text-white',
    critical: 'bg-[var(--error)] text-white',
    promo: 'bg-white/20 text-white',
};

const CTA_STYLES: Record<PlanPrompt['variant'], string> = {
    basic: 'bg-[var(--rose)] hover:bg-[var(--rose-100)] text-white',
    info: 'bg-[var(--info-400)] hover:opacity-90 text-white',
    warning: 'bg-[var(--rose)] hover:bg-[var(--rose-100)] text-white',
    critical: 'bg-[var(--error)] hover:opacity-90 text-white',
    promo: 'bg-white text-[var(--violet)] hover:bg-white/90',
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
                role="status"
            >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                    {prompt.badge ? (
                        <span
                            className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${BADGE_STYLES[prompt.variant]}`}
                        >
                            {prompt.badge}
                        </span>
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
                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors md:px-4 md:py-2 md:text-sm ${CTA_STYLES[prompt.variant]}`}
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
                            className="rounded p-1 hover:opacity-80"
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
                className={`inline-flex max-w-full items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${CHIP_VARIANT_STYLES[prompt.variant]}`}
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
                        className={`shrink-0 rounded-full p-0.5 hover:opacity-80 ${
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
            className={`flex items-start justify-between gap-3 rounded-lg border ${
                compact ? 'px-3 py-2' : 'px-4 py-3'
            } ${VARIANT_STYLES[prompt.variant]}`}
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
                        className={`mt-2 inline-block text-sm font-semibold underline ${
                            isPromo ? 'text-white' : ''
                        }`}
                    >
                        {prompt.cta.label}
                    </Link>
                ) : null}
            </div>
            {prompt.dismissible && onDismiss ? (
                <button
                    type="button"
                    aria-label="Cerrar aviso"
                    onClick={() => onDismiss(prompt.id)}
                    className={`shrink-0 rounded p-1 hover:opacity-80 ${
                        isPromo ? 'text-white' : ''
                    }`}
                >
                    <X size={16} />
                </button>
            ) : null}
        </div>
    );
}
