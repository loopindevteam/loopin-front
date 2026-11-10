'use client';

import type { ReactNode } from 'react';
import { formatSubscriptionDate as formatDate } from '@/lib/business/plan/formatSubscriptionDate';
import { SUBSCRIPTION_DETAILS } from '@/lib/business/plan/subscriptionCopy';
import type { Subscription } from '@/types/domain/billing';

function DetailItem({
    label,
    value,
    emphasize = false,
}: {
    label: string;
    value: ReactNode;
    emphasize?: boolean;
}) {
    return (
        <div>
            <dt className="text-xs font-medium text-[var(--lp-color-text-secondary)]">
                {label}
            </dt>
            <dd
                className={
                    emphasize
                        ? 'mt-0.5 text-sm font-semibold text-[var(--lp-color-text)]'
                        : 'mt-0.5 text-sm text-[var(--lp-color-text)]'
                }
            >
                {value}
            </dd>
        </div>
    );
}

export default function SubscriptionDetails({
    subscription,
    operatingPlanName,
}: {
    subscription: Subscription;
    operatingPlanName?: string | null;
}) {
    // Una cancelada o pausada no renueva: monto y próximo cobro ya no aplican.
    const renews = subscription.status !== 'cancelled' && subscription.status !== 'paused';
    const nextPayment = renews ? formatDate(subscription.next_payment_date) : null;
    const periodEnd = formatDate(subscription.current_period_end);

    return (
        <dl className="grid gap-3 sm:grid-cols-2">
            {operatingPlanName ? (
                <DetailItem
                    label={SUBSCRIPTION_DETAILS.operatingPlan}
                    value={operatingPlanName}
                    emphasize
                />
            ) : null}
            {subscription.plan ? (
                <DetailItem
                    label={SUBSCRIPTION_DETAILS.subscriptionPlan}
                    value={subscription.plan}
                    emphasize
                />
            ) : null}
            {renews && subscription.amount != null && subscription.currency ? (
                <DetailItem
                    label={SUBSCRIPTION_DETAILS.amount}
                    value={`${subscription.amount} ${subscription.currency}`}
                />
            ) : null}
            {nextPayment ? (
                <DetailItem
                    label={SUBSCRIPTION_DETAILS.nextPayment}
                    value={nextPayment}
                />
            ) : null}
            {periodEnd ? (
                <DetailItem
                    label={SUBSCRIPTION_DETAILS.periodEnd}
                    value={periodEnd}
                />
            ) : null}
        </dl>
    );
}
