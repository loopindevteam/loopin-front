'use client';

import { useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Loader2, RefreshCw } from 'lucide-react';
import Button from '@/components/ui/buttons/Button';
import { ConfirmDialog } from '@/components/modals/ConfirmDialog';
import {
    useCancelSubscription,
    useCurrentSubscription,
    useSyncSubscription,
} from '@/hooks/business/useBilling';
import { useRefreshCompliance } from '@/hooks/business/useCompliance';
import { resolveInitPointRedirect } from '@/lib/business/plan/redirectToInitPoint';
import {
    SUBSCRIPTION_ACTIONS,
    SUBSCRIPTION_CANCEL,
    SUBSCRIPTION_DETAILS,
    SUBSCRIPTION_STATUS_DESCRIPTIONS,
    SUBSCRIPTION_STATUS_LABELS,
} from '@/lib/business/plan/subscriptionCopy';
import { ApiDomainError } from '@/types/api/domain-error';
import type { Subscription, SubscriptionStatus } from '@/types/domain/billing';

interface SubscriptionStatusPanelProps {
    showCancel?: boolean;
    showNavigation?: boolean;
    /** Plan vigente según compliance (con el que opera el comercio). */
    operatingPlanName?: string | null;
    className?: string;
}

function formatDate(value: string | null | undefined): string | null {
    if (!value) return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    return date.toLocaleDateString('es-AR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

function statusTone(status: SubscriptionStatus): string {
    switch (status) {
        case 'active':
            return 'bg-emerald-50 text-emerald-800 border-emerald-200';
        case 'pending_checkout':
        case 'grace_period':
            return 'bg-amber-50 text-amber-800 border-amber-200';
        case 'payment_failed':
        case 'error':
            return 'bg-red-50 text-red-700 border-red-200';
        case 'cancelled':
        case 'expired':
            return 'bg-gray-50 text-gray-700 border-gray-200';
        default:
            return 'bg-[var(--violet-50)] text-[var(--violet)] border-[var(--violet-200)]';
    }
}

/** Estados donde la suscripción sigue "viva" y se puede cancelar. */
const ACTIVE_LIKE_STATUSES: ReadonlySet<SubscriptionStatus> = new Set([
    'active',
    'grace_period',
    'paused',
]);

/** Estados donde tiene sentido ofrecer "sincronizar" contra el proveedor de pago. */
const SYNCABLE_STATUSES: ReadonlySet<SubscriptionStatus> = new Set([
    'pending_checkout',
    'grace_period',
    'payment_failed',
    'error',
]);

function actionErrorMessage(error: unknown, fallback: string): string {
    if (error instanceof ApiDomainError && error.code === 'RATE_LIMITED') {
        return 'Demasiados intentos. Esperá un minuto antes de actualizar de nuevo.';
    }
    if (error instanceof ApiDomainError) return error.message;
    return error instanceof Error ? error.message : fallback;
}

function SubscriptionDetails({
    subscription,
    operatingPlanName,
}: {
    subscription: Subscription;
    operatingPlanName?: string | null;
}) {
    const nextPayment = formatDate(subscription.next_payment_date);
    const periodEnd = formatDate(subscription.current_period_end);

    return (
        <dl className="grid gap-2 text-sm text-gray-600 sm:grid-cols-2">
            {operatingPlanName ? (
                <div>
                    <dt className="font-medium text-gray-500">
                        {SUBSCRIPTION_DETAILS.operatingPlan}
                    </dt>
                    <dd className="font-semibold text-gray-900">{operatingPlanName}</dd>
                </div>
            ) : null}
            {subscription.plan ? (
                <div>
                    <dt className="font-medium text-gray-500">
                        {SUBSCRIPTION_DETAILS.subscriptionPlan}
                    </dt>
                    <dd>{subscription.plan}</dd>
                </div>
            ) : null}
            {subscription.amount != null && subscription.currency ? (
                <div>
                    <dt className="font-medium text-gray-500">
                        {SUBSCRIPTION_DETAILS.amount}
                    </dt>
                    <dd>
                        {subscription.amount} {subscription.currency}
                    </dd>
                </div>
            ) : null}
            {nextPayment ? (
                <div>
                    <dt className="font-medium text-gray-500">
                        {SUBSCRIPTION_DETAILS.nextPayment}
                    </dt>
                    <dd>{nextPayment}</dd>
                </div>
            ) : null}
            {periodEnd ? (
                <div>
                    <dt className="font-medium text-gray-500">
                        {SUBSCRIPTION_DETAILS.periodEnd}
                    </dt>
                    <dd>{periodEnd}</dd>
                </div>
            ) : null}
        </dl>
    );
}

export default function SubscriptionStatusPanel({
    showCancel = true,
    showNavigation = false,
    operatingPlanName = null,
    className = '',
}: SubscriptionStatusPanelProps) {
    const [cancelOpen, setCancelOpen] = useState(false);
    const subscriptionQuery = useCurrentSubscription({ polling: true });
    const syncMutation = useSyncSubscription();
    const cancelMutation = useCancelSubscription();
    const refreshComplianceMutation = useRefreshCompliance();

    const subscription = subscriptionQuery.data?.suscripcion;
    const status = subscription?.status ?? 'none';

    if (subscriptionQuery.isLoading) {
        return (
            <div
                className={`rounded-xl border border-gray-200 bg-white p-6 flex items-center gap-3 text-gray-500 ${className}`}
            >
                <Loader2 className="h-4 w-4 animate-spin" />
                Cargando suscripción…
            </div>
        );
    }

    if (!subscription || status === 'none') {
        return null;
    }

    const resumeUrl = resolveInitPointRedirect(subscription.init_point);
    const canResumeCheckout = status === 'pending_checkout' && resumeUrl != null;
    const canCancel = showCancel && ACTIVE_LIKE_STATUSES.has(status);
    const canSync = SYNCABLE_STATUSES.has(status);

    const handleSync = async () => {
        try {
            const result = await syncMutation.mutateAsync();
            if (result.suscripcion?.status === 'active') {
                await refreshComplianceMutation.mutateAsync();
            }
            toast.success('Estado actualizado.');
        } catch (error) {
            toast.error(actionErrorMessage(error, 'No se pudo actualizar el estado.'));
        }
    };

    const handleCancel = async () => {
        try {
            await cancelMutation.mutateAsync({});
        } catch (error) {
            toast.error(actionErrorMessage(error, 'No se pudo cancelar la suscripción.'));
            throw error;
        }
    };

    return (
        <>
            <section
                className={`rounded-xl border border-gray-200 bg-white p-6 space-y-4 ${className}`}
            >
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                            {SUBSCRIPTION_DETAILS.panelTitle}
                        </p>
                        <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${statusTone(status)}`}
                        >
                            {SUBSCRIPTION_STATUS_LABELS[status]}
                        </span>
                        <p className="text-sm text-gray-600">
                            {SUBSCRIPTION_STATUS_DESCRIPTIONS[status]}
                        </p>
                    </div>
                    {subscriptionQuery.isFetching && !subscriptionQuery.isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin text-[var(--violet)]" />
                    ) : null}
                </div>

                <SubscriptionDetails
                    subscription={subscription}
                    operatingPlanName={operatingPlanName}
                />

                <div className="flex flex-wrap gap-2">
                    {canResumeCheckout ? (
                        <Button
                            type="button"
                            variant="primary"
                            onClick={() => window.location.assign(resumeUrl!)}
                        >
                            {SUBSCRIPTION_ACTIONS.resumeCheckout}
                        </Button>
                    ) : null}

                    {canSync ? (
                        <Button
                            type="button"
                            variant="secondary"
                            disabled={syncMutation.isPending}
                            onClick={() => void handleSync()}
                        >
                            <RefreshCw
                                className={`mr-2 h-4 w-4 ${syncMutation.isPending ? 'animate-spin' : ''}`}
                            />
                            {syncMutation.isPending
                                ? SUBSCRIPTION_ACTIONS.syncing
                                : SUBSCRIPTION_ACTIONS.sync}
                        </Button>
                    ) : null}

                    {canCancel ? (
                        <Button
                            type="button"
                            variant="danger"
                            disabled={cancelMutation.isPending}
                            onClick={() => setCancelOpen(true)}
                        >
                            {SUBSCRIPTION_ACTIONS.cancel}
                        </Button>
                    ) : null}

                    {showNavigation ? (
                        <>
                            <Link href="/res/plan">
                                <Button type="button" variant="secondary">
                                    {SUBSCRIPTION_ACTIONS.goToPlans}
                                </Button>
                            </Link>
                            <Link href="/res/dashboard">
                                <Button type="button" variant="secondary">
                                    {SUBSCRIPTION_ACTIONS.goToDashboard}
                                </Button>
                            </Link>
                        </>
                    ) : null}
                </div>
            </section>

            <ConfirmDialog
                isOpen={cancelOpen}
                onClose={() => setCancelOpen(false)}
                onConfirm={handleCancel}
                title={SUBSCRIPTION_CANCEL.title}
                message={SUBSCRIPTION_CANCEL.message}
                confirmText={SUBSCRIPTION_CANCEL.confirm}
                variant="warning"
            />
        </>
    );
}
