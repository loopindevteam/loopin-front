'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import {
    AlertCircle,
    CheckCircle2,
    Clock,
    Loader2,
    PauseCircle,
    RefreshCw,
    XCircle,
} from 'lucide-react';
import Button from '@/components/ui/buttons/Button';
import { ConfirmDialog } from '@/components/modals/ConfirmDialog';
import {
    useCancelSubscription,
    useChangePlan,
    useCurrentSubscription,
    useSyncSubscription,
} from '@/hooks/business/useBilling';
import { useRefreshComplianceQuietly } from '@/hooks/business/useCompliance';
import { formatSubscriptionDate as formatDate } from '@/lib/business/plan/formatSubscriptionDate';
import { PLAN_LIMIT_LABELS } from '@/lib/business/plan/planCopy';
import {
    canUndoPendingPlanChange,
    isSubscriptionSyncable,
} from '@/lib/business/plan/subscriptionActions';
import {
    navigateCheckoutWindow,
    resolveInitPointRedirect,
} from '@/lib/business/plan/redirectToInitPoint';
import {
    SUBSCRIPTION_ACTIONS,
    SUBSCRIPTION_CANCEL,
    SUBSCRIPTION_CHECKOUT,
    SUBSCRIPTION_DETAILS,
    SUBSCRIPTION_PENDING_CHANGE,
    SUBSCRIPTION_STATUS_DESCRIPTIONS,
    SUBSCRIPTION_STATUS_LABELS,
    cancelledWithAccessDescription,
    pausedWithAccessDescription,
    pendingPlanChangeMessage,
} from '@/lib/business/plan/subscriptionCopy';
import { ApiDomainError } from '@/types/api/domain-error';
import type {
    PendingPlanChange,
    Subscription,
    SubscriptionStatus,
} from '@/types/domain/billing';

interface SubscriptionStatusPanelProps {
    showCancel?: boolean;
    showNavigation?: boolean;
    /** Plan vigente según compliance (con el que opera el comercio). */
    operatingPlanName?: string | null;
    className?: string;
}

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

/** Estados donde la suscripción sigue "viva" y se puede cancelar. */
const ACTIVE_LIKE_STATUSES: ReadonlySet<SubscriptionStatus> = new Set([
    'active',
    'grace_period',
    'paused',
]);

function actionErrorMessage(error: unknown, fallback: string): string {
    if (error instanceof ApiDomainError && error.code === 'RATE_LIMITED') {
        return 'Demasiados intentos. Esperá un minuto antes de actualizar de nuevo.';
    }
    if (error instanceof ApiDomainError) return error.message;
    return error instanceof Error ? error.message : fallback;
}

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

function SubscriptionDetails({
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

function PendingPlanChangeNotice({
    change,
    currentPlanCode,
    canUndo,
    isPaused,
    hasAccess,
}: {
    change: PendingPlanChange;
    currentPlanCode: string | null;
    canUndo: boolean;
    isPaused: boolean;
    hasAccess: boolean;
}) {
    const changePlanMutation = useChangePlan();
    const { refreshQuietly: refreshComplianceQuietly } = useRefreshComplianceQuietly();
    const date = formatDate(change.efectivo_desde);
    const isDowngrade = change.tipo === 'downgrade';
    // Downgrade: pedir el plan actual lo anula. Upgrade sin cobrar: volver al plan de origen.
    const undoTarget = isDowngrade ? currentPlanCode : change.pla_codigo_desde;

    const handleUndo = async () => {
        if (!undoTarget) return;
        try {
            const response = await changePlanMutation.mutateAsync({ pla_codigo: undoTarget });
            await refreshComplianceQuietly();
            toast.success(response.mensaje || SUBSCRIPTION_PENDING_CHANGE.annulSuccess);
        } catch (error) {
            toast.error(actionErrorMessage(error, 'No se pudo anular el cambio de plan.'));
        }
    };

    return (
        <div className="space-y-2 rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-elevated)] p-4">
            <p className="text-sm font-semibold text-[var(--lp-color-text)]">
                {pendingPlanChangeMessage(change, date, { isPaused, hasAccess })}
            </p>
            {isDowngrade && change.limites_excedidos.length > 0 ? (
                <div className="space-y-1 text-sm text-[var(--lp-color-text-secondary)]">
                    <p>{SUBSCRIPTION_PENDING_CHANGE.exceededTitle}</p>
                    <ul className="list-disc space-y-0.5 pl-5">
                        {change.limites_excedidos.map((limit) => (
                            <li key={limit.limite_codigo}>
                                {SUBSCRIPTION_PENDING_CHANGE.exceededItem(
                                    PLAN_LIMIT_LABELS[limit.limite_codigo],
                                    limit.uso_actual,
                                    limit.limite_valor
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            ) : null}
            {canUndo && undoTarget ? (
                <Button
                    type="button"
                    variant="secondary"
                    disabled={changePlanMutation.isPending}
                    onClick={() => void handleUndo()}
                >
                    {isDowngrade
                        ? SUBSCRIPTION_PENDING_CHANGE.annul
                        : SUBSCRIPTION_PENDING_CHANGE.revert(change.plan_desde)}
                </Button>
            ) : null}
        </div>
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
    const { refreshQuietly: refreshComplianceQuietly } = useRefreshComplianceQuietly();

    const subscription = subscriptionQuery.data?.suscripcion;
    const status = subscription?.status ?? 'none';

    if (subscriptionQuery.isLoading) {
        return (
            <div
                className={`flex items-center gap-3 rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-raised)] p-6 text-[var(--lp-color-text-secondary)] ${className}`}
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
    const canSync = isSubscriptionSyncable(status);
    const tone = statusTone(status);
    const periodEndLabel = formatDate(subscription.current_period_end);
    let description = SUBSCRIPTION_STATUS_DESCRIPTIONS[status];
    if (status === 'cancelled' && subscription.has_access) {
        description = cancelledWithAccessDescription(periodEndLabel);
    } else if (status === 'paused' && subscription.has_access) {
        description = pausedWithAccessDescription(periodEndLabel);
    }
    const pendingChange = subscription.cambio_plan_pendiente ?? null;

    const handleSync = async () => {
        try {
            const result = await syncMutation.mutateAsync();
            // Si solo falla el refresh de compliance, el sync igual quedó bien.
            if (result.suscripcion?.status === 'active') {
                await refreshComplianceQuietly();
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
                className={`space-y-5 rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-raised)] p-5 shadow-[var(--lp-shadow-sm)] sm:p-6 ${className}`}
            >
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
                    {subscriptionQuery.isFetching && !subscriptionQuery.isLoading ? (
                        <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[var(--violet)]" />
                    ) : null}
                </div>

                <SubscriptionDetails
                    subscription={subscription}
                    operatingPlanName={operatingPlanName}
                />

                {pendingChange ? (
                    <PendingPlanChangeNotice
                        change={pendingChange}
                        currentPlanCode={subscription.pla_codigo}
                        canUndo={canUndoPendingPlanChange(status)}
                        isPaused={status === 'paused'}
                        hasAccess={Boolean(subscription.has_access)}
                    />
                ) : null}

                <div className="flex flex-col gap-3 border-t border-[var(--lp-color-border)] pt-4">
                    <div className="flex flex-wrap gap-2">
                        {canResumeCheckout ? (
                            <Button
                                type="button"
                                variant="primary"
                                onClick={() => {
                                    const opened = navigateCheckoutWindow(
                                        null,
                                        resumeUrl!
                                    );
                                    if (!opened) {
                                        toast.error(SUBSCRIPTION_CHECKOUT.popupBlocked);
                                        return;
                                    }
                                    toast.success(SUBSCRIPTION_CHECKOUT.opened);
                                }}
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
