"use client";

import EncargadoPageBody from '@/components/layouts/encargado/EncargadoPageBody';
import EncargadoPageShell from '@/components/layouts/encargado/EncargadoPageShell';
import EncargadoPageHeader from '@/components/layouts/encargado/EncargadoPageHeader';
import {
    PlanPricingStack,
    SubscriptionStatusPanel,
    PlanLimitUsagePanel,
    ComplianceRefreshButton,
    usePlanEcosystem,
} from '@/components/business/plan';
import { PLAN_PROMPTS } from '@/lib/business/plan';

export default function PlanPageClient() {
    const {
        context,
        plans,
        limitUsage,
        canManageBilling,
        subscriptionStatus,
        subscriptionPlanCode,
        displayPlanName,
        isLoading,
        isError,
        error,
        refetch,
        openSubscribeCheckout,
    } = usePlanEcosystem();

    if (!context) {
        return (
            <EncargadoPageShell scroll="viewport">
                <EncargadoPageHeader
                    title="Planes"
                    subtitle="Cargando planes..."
                    className="text-center md:text-left"
                />
                <EncargadoPageBody className="flex flex-col pb-4">
                    <div className="flex-1">
                        <PlanPricingStack
                            plans={[]}
                            context={{
                                planCode: '',
                                planName: '',
                                source: 'free_plan',
                                isFreePlan: true,
                                hasPaidAccess: false,
                                isCompliant: true,
                                isSuspended: false,
                                exceededLimits: [],
                                currentPlanLimits: {},
                                canManageBilling: false,
                            }}
                            canManageBilling={false}
                            isLoading
                        />
                    </div>
                    <p className="mt-auto shrink-0 pt-6 text-center text-xs text-gray-500">
                        {PLAN_PROMPTS.mpFooter}
                    </p>
                </EncargadoPageBody>
            </EncargadoPageShell>
        );
    }

    return (
        <EncargadoPageShell scroll="viewport">
            <EncargadoPageHeader
                title="Planes"
                subtitle="Elegí el plan que mejor se adapte a tu negocio"
                className="text-center md:text-left"
            />

            <EncargadoPageBody className="flex flex-col pb-4">
                <div className="flex flex-1 flex-col space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <ComplianceRefreshButton />
                    </div>

                    <PlanLimitUsagePanel items={limitUsage} />

                    {canManageBilling ? (
                        <SubscriptionStatusPanel
                            showCancel
                            operatingPlanName={displayPlanName}
                        />
                    ) : null}

                    <PlanPricingStack
                        plans={plans}
                        context={context}
                        canManageBilling={canManageBilling}
                        subscriptionStatus={subscriptionStatus}
                        subscriptionPlanCode={subscriptionPlanCode}
                        isLoading={isLoading}
                        isError={isError}
                        error={error}
                        onRetry={() => void refetch()}
                        onSubscribe={openSubscribeCheckout}
                    />
                </div>

                <p className="mt-auto shrink-0 pt-6 text-center text-xs text-gray-500">
                    {PLAN_PROMPTS.mpFooter}
                </p>
            </EncargadoPageBody>
        </EncargadoPageShell>
    );
}
