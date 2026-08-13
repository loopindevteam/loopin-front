'use client';

import { useEffect, useRef } from 'react';
import EncargadoPageBody from '@/components/layouts/encargado/EncargadoPageBody';
import EncargadoPageShell from '@/components/layouts/encargado/EncargadoPageShell';
import EncargadoPageHeader from '@/components/layouts/encargado/EncargadoPageHeader';
import {
    SubscriptionStatusPanel,
    usePlanEcosystem,
} from '@/components/business/plan';
import { SUBSCRIPTION_STATUS_LABELS } from '@/lib/business/plan/subscriptionCopy';

export default function PaymentResultClient() {
    const { context, subscriptionStatus, displayPlanName, refreshCompliance } =
        usePlanEcosystem();
    const refreshedForActiveRef = useRef(false);

    useEffect(() => {
        if (refreshedForActiveRef.current) return;
        if (subscriptionStatus !== 'active' && subscriptionStatus !== 'grace_period') {
            return;
        }
        refreshedForActiveRef.current = true;
        void refreshCompliance();
    }, [subscriptionStatus, refreshCompliance]);

    const statusLabel =
        SUBSCRIPTION_STATUS_LABELS[subscriptionStatus] ??
        SUBSCRIPTION_STATUS_LABELS.pending_checkout;

    return (
        <EncargadoPageShell scroll="viewport">
            <EncargadoPageHeader
                title="Resultado del pago"
                subtitle={statusLabel}
            />

            <EncargadoPageBody className="max-w-2xl space-y-4 pb-4">
                <SubscriptionStatusPanel
                    showCancel
                    showNavigation
                    operatingPlanName={displayPlanName ?? context?.planName}
                />
            </EncargadoPageBody>
        </EncargadoPageShell>
    );
}
