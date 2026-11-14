'use client';

import toast from 'react-hot-toast';
import Button from '@/components/ui/buttons/Button';
import { useChangePlan } from '@/hooks/business/useBilling';
import { useRefreshComplianceQuietly } from '@/hooks/business/useCompliance';
import { formatSubscriptionDate as formatDate } from '@/lib/business/plan/formatSubscriptionDate';
import { PLAN_LIMIT_LABELS } from '@/lib/business/plan/planCopy';
import {
    canUndoPendingPlanChange,
    subscriptionActionErrorMessage,
} from '@/lib/business/plan/subscriptionActions';
import {
    SUBSCRIPTION_PANEL_FEEDBACK,
    SUBSCRIPTION_PENDING_CHANGE,
    pendingPlanChangeMessage,
} from '@/lib/business/plan/subscriptionCopy';
import type { PendingPlanChange, Subscription } from '@/types/domain/billing';

export default function PendingPlanChangeNotice({
    change,
    subscription,
}: {
    change: PendingPlanChange;
    subscription: Subscription;
}) {
    const changePlanMutation = useChangePlan();
    const { refreshQuietly: refreshComplianceQuietly } = useRefreshComplianceQuietly();
    const date = formatDate(change.efectivo_desde);
    const isDowngrade = change.tipo === 'downgrade';
    // Downgrade: pedir el plan actual lo anula. Upgrade sin cobrar: volver al plan de origen.
    const undoTarget = isDowngrade ? subscription.pla_codigo : change.pla_codigo_desde;
    const canUndo = canUndoPendingPlanChange(subscription.status);

    const handleUndo = async () => {
        if (!undoTarget) return;
        try {
            const response = await changePlanMutation.mutateAsync({ pla_codigo: undoTarget });
            await refreshComplianceQuietly();
            toast.success(response.mensaje || SUBSCRIPTION_PENDING_CHANGE.annulSuccess);
        } catch (error) {
            toast.error(subscriptionActionErrorMessage(error, SUBSCRIPTION_PANEL_FEEDBACK.annulFailed));
        }
    };

    return (
        <div className="space-y-2 rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-elevated)] p-4">
            <p className="text-sm font-semibold text-[var(--lp-color-text)]">
                {pendingPlanChangeMessage(change, date, {
                    isPaused: subscription.status === 'paused',
                    hasAccess: subscription.has_access,
                })}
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
