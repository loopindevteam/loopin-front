'use client';

import EncargadoPageBody from '@/components/layouts/encargado/EncargadoPageBody';
import EncargadoPageShell from '@/components/layouts/encargado/EncargadoPageShell';
import EncargadoPageHeader from '@/components/layouts/encargado/EncargadoPageHeader';
import {
    SubscriptionStatusPanel,
    ComplianceRefreshButton,
    usePlanEcosystem,
} from '@/components/business/plan';
import { SUBSCRIPTION_STATUS_DESCRIPTIONS } from '@/lib/business/plan/subscriptionCopy';

export default function PaymentResultClient() {
    const { context } = usePlanEcosystem();

    return (
        <EncargadoPageShell scroll="viewport">
            <EncargadoPageHeader
                title="Resultado del pago"
                subtitle="Consultamos el estado con Mercado Pago"
            />

            <EncargadoPageBody className="max-w-2xl space-y-4 pb-4">
                <p className="text-sm text-gray-600">
                    {SUBSCRIPTION_STATUS_DESCRIPTIONS.pending_checkout}
                </p>

                <SubscriptionStatusPanel
                    showCancel
                    showNavigation
                    operatingPlanName={context?.planName}
                />

                <ComplianceRefreshButton />
            </EncargadoPageBody>
        </EncargadoPageShell>
    );
}
