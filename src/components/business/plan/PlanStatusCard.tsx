'use client';

import { CreditCard, AlertTriangle } from 'lucide-react';
import type { PlanContext } from '@/lib/business/plan';
import { PLAN_STATUS, getPlanLimitLabel } from '@/lib/business/plan';
import SettingsCard from '@/components/layouts/encargado/SettingsCard';

interface PlanStatusCardProps {
    context: PlanContext;
}

/** Resumen compacto — usar PlanBillingSummary / PlanConfigTabPanel en config tab planes */
export default function PlanStatusCard({ context }: PlanStatusCardProps) {
    const statusLabel = context.isFreePlan
        ? PLAN_STATUS.freeIncluded
        : context.hasPaidAccess
          ? PLAN_STATUS.activeSubscription
          : context.planName;

    return (
        <SettingsCard
            title="Tu plan"
            subtitle={statusLabel}
            icon={<CreditCard className="w-5 h-5 text-white" />}
        >
            <div className="space-y-3">
                <p className="text-sm text-gray-600">
                    Plan efectivo:{' '}
                    <span className="font-semibold text-[var(--violet)]">
                        {context.planName}
                    </span>
                </p>

                {!context.isCompliant && context.exceededLimits.length > 0 ? (
                    <div className="rounded-[var(--lp-radius-sm)] bg-[var(--lp-color-warning-surface)] border border-[var(--lp-color-warning-border)] p-3">
                        <div className="flex items-start gap-2">
                            <AlertTriangle className="w-4 h-4 text-[var(--lp-color-warning)] mt-0.5 shrink-0" />
                            <div className="text-sm text-[var(--lp-color-warning)]">
                                <p className="font-medium mb-1">{PLAN_STATUS.notCompliant}</p>
                                <ul className="list-disc list-inside space-y-0.5">
                                    {context.exceededLimits.map((item) => (
                                        <li key={item.limite_codigo}>
                                            {getPlanLimitLabel(item.limite_codigo)}:{' '}
                                            {item.uso_actual} / {item.limite_valor}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                ) : null}

                {context.isSuspended ? (
                    <p className="text-sm text-red-600">{PLAN_STATUS.suspended}</p>
                ) : null}
            </div>
        </SettingsCard>
    );
}
