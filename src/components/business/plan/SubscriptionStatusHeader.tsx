'use client';

import type { ReactNode } from 'react';
import {
    AlertCircle,
    CheckCircle2,
    Clock,
    Loader2,
    PauseCircle,
    XCircle,
} from 'lucide-react';
import { formatSubscriptionDate as formatDate } from '@/lib/business/plan/formatSubscriptionDate';
import {
    SUBSCRIPTION_DETAILS,
    SUBSCRIPTION_STATUS_LABELS,
    subscriptionStatusDescription,
} from '@/lib/business/plan/subscriptionCopy';
import type { Subscription, SubscriptionStatus } from '@/types/domain/billing';

function statusTone(status: SubscriptionStatus): {
    iconWrap: string;
    icon: ReactNode;
} {
    switch (status) {
        case 'active':
            return {
                iconWrap: 'bg-emerald-100 text-emerald-700',
                icon: <CheckCircle2 className="h-6 w-6" aria-hidden />,
            };
        case 'pending_checkout':
        case 'grace_period':
            return {
                iconWrap: 'bg-amber-100 text-amber-700',
                icon: <Clock className="h-6 w-6" aria-hidden />,
            };
        case 'payment_failed':
        case 'error':
            return {
                iconWrap: 'bg-red-100 text-red-700',
                icon: <AlertCircle className="h-6 w-6" aria-hidden />,
            };
        case 'cancelled':
        case 'expired':
            return {
                iconWrap:
                    'bg-[var(--lp-color-surface-elevated)] text-[var(--lp-color-text-secondary)]',
                icon: <XCircle className="h-6 w-6" aria-hidden />,
            };
        case 'paused':
            return {
                iconWrap:
                    'bg-[var(--lp-color-surface-elevated)] text-[var(--lp-color-text-secondary)]',
                icon: <PauseCircle className="h-6 w-6" aria-hidden />,
            };
        default:
            return {
                iconWrap: 'bg-[var(--violet-50)] text-[var(--violet)]',
                icon: <Clock className="h-6 w-6" aria-hidden />,
            };
    }
}

export default function SubscriptionStatusHeader({
    subscription,
    isRefreshing,
}: {
    subscription: Subscription;
    isRefreshing: boolean;
}) {
    const { status } = subscription;
    const tone = statusTone(status);
    const description = subscriptionStatusDescription(status, {
        hasAccess: subscription.has_access,
        periodEnd: formatDate(subscription.current_period_end),
    });

    return (
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
                <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${tone.iconWrap}`}
                >
                    {tone.icon}
                </div>
                <div className="min-w-0 space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[var(--lp-color-text-secondary)]">
                        {SUBSCRIPTION_DETAILS.panelTitle}
                    </p>
                    <h2 className="text-lg font-bold text-[var(--lp-color-text)]">
                        {SUBSCRIPTION_STATUS_LABELS[status]}
                    </h2>
                    <p className="max-w-xl text-sm text-[var(--lp-color-text-secondary)]">
                        {description}
                    </p>
                </div>
            </div>
            {isRefreshing ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[var(--violet)]" />
            ) : null}
        </div>
    );
}
