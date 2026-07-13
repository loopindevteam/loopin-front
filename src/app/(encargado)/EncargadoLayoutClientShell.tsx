"use client";

import EncargadoLayoutShell from "@/components/layouts/EncargadoLayoutShell";
import { PlanEcosystemProvider } from "@/components/business/plan";
import { SidebarProvider } from "@/context/SideBarContext";
import type { BillingPlansResponse } from "@/types/domain/billing";
import type { ComplianceResponse } from "@/types/domain/compliance";

interface EncargadoLayoutClientShellProps {
    children: React.ReactNode;
    initialCompliance?: ComplianceResponse;
    initialPlans?: BillingPlansResponse;
}

export default function EncargadoLayoutClientShell({
    children,
    initialCompliance,
    initialPlans,
}: EncargadoLayoutClientShellProps) {
    return (
        <SidebarProvider>
            <PlanEcosystemProvider
                initialCompliance={initialCompliance}
                initialPlans={initialPlans}
            >
                <EncargadoLayoutShell>{children}</EncargadoLayoutShell>
            </PlanEcosystemProvider>
        </SidebarProvider>
    );
}
