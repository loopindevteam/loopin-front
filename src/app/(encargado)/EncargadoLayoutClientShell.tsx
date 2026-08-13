"use client";

import EncargadoLayoutShell from "@/components/layouts/EncargadoLayoutShell";
import TermsAcceptanceGate from "@/components/business/terminos/TermsAcceptanceGate";
import { PlanEcosystemProvider } from "@/components/business/plan";
import { SidebarProvider } from "@/context/SideBarContext";
import ScrollToTopOnNavigate from "@/components/ScrollToTopOnNavigate";
import type { BillingPlansResponse } from "@/types/domain/billing";
import type { ComplianceResponse } from "@/types/domain/compliance";

interface EncargadoLayoutClientShellProps {
    children: React.ReactNode;
    initialCompliance?: ComplianceResponse;
    initialPlans?: BillingPlansResponse;
    /** Skip POSTs de compliance/billing hasta aceptar TyC. */
    tycBlocked?: boolean;
}

export default function EncargadoLayoutClientShell({
    children,
    initialCompliance,
    initialPlans,
    tycBlocked = false,
}: EncargadoLayoutClientShellProps) {
    return (
        <SidebarProvider>
            <PlanEcosystemProvider
                initialCompliance={initialCompliance}
                initialPlans={initialPlans}
                queriesEnabled={!tycBlocked}
            >
                <TermsAcceptanceGate />
                <ScrollToTopOnNavigate />
                <EncargadoLayoutShell>{children}</EncargadoLayoutShell>
            </PlanEcosystemProvider>
        </SidebarProvider>
    );
}
