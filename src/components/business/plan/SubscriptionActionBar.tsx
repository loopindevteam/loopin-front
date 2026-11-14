'use client';

import Link from 'next/link';
import { RefreshCw } from 'lucide-react';
import Button from '@/components/ui/buttons/Button';
import type { SubscriptionPanelActions } from '@/hooks/business/useSubscriptionPanelActions';
import { resolveInitPointRedirect } from '@/lib/business/plan/redirectToInitPoint';
import {
    isSubscriptionCancellable,
    isSubscriptionSyncable,
} from '@/lib/business/plan/subscriptionActions';
import { SUBSCRIPTION_ACTIONS } from '@/lib/business/plan/subscriptionCopy';
import type { Subscription } from '@/types/domain/billing';

export default function SubscriptionActionBar({
    subscription,
    actions,
    showCancel,
    showNavigation,
}: {
    subscription: Subscription;
    actions: SubscriptionPanelActions;
    showCancel: boolean;
    showNavigation: boolean;
}) {
    const { status } = subscription;
    const resumeUrl =
        status === 'pending_checkout' ? resolveInitPointRedirect(subscription.init_point) : null;
    const canCancel = showCancel && isSubscriptionCancellable(status);

    return (
        <div className="flex flex-col gap-3 border-t border-[var(--lp-color-border)] pt-4">
            <div className="flex flex-wrap gap-2">
                {resumeUrl ? (
                    <Button
                        type="button"
                        variant="primary"
                        onClick={() => actions.resumeCheckout(resumeUrl)}
                    >
                        {SUBSCRIPTION_ACTIONS.resumeCheckout}
                    </Button>
                ) : null}

                {isSubscriptionSyncable(status) ? (
                    <Button
                        type="button"
                        variant="secondary"
                        disabled={actions.isSyncing}
                        onClick={() => void actions.sync()}
                    >
                        <RefreshCw
                            className={`mr-2 h-4 w-4 ${actions.isSyncing ? 'animate-spin' : ''}`}
                        />
                        {actions.isSyncing
                            ? SUBSCRIPTION_ACTIONS.syncing
                            : SUBSCRIPTION_ACTIONS.sync}
                    </Button>
                ) : null}

                {canCancel ? (
                    <Button
                        type="button"
                        variant="danger"
                        disabled={actions.isCancelling}
                        onClick={actions.openCancel}
                    >
                        {SUBSCRIPTION_ACTIONS.cancel}
                    </Button>
                ) : null}
            </div>

            {showNavigation ? (
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    <Link
                        href="/res/plan"
                        className="font-medium text-[var(--violet)] hover:underline"
                    >
                        {SUBSCRIPTION_ACTIONS.goToPlans}
                    </Link>
                    <Link
                        href="/res/dashboard"
                        className="text-[var(--lp-color-text-secondary)] hover:text-[var(--violet)] hover:underline"
                    >
                        {SUBSCRIPTION_ACTIONS.goToDashboard}
                    </Link>
                </div>
            ) : null}
        </div>
    );
}
