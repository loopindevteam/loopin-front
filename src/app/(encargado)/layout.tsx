import EncargadoLayoutClientShell from './EncargadoLayoutClientShell';
import {
    getBillingPlansServer,
    getComplianceServer,
} from '@/lib/server/queries/business-features';
import { requireEncargadoPanelReady } from '@/lib/server/auth/requireAuth';

export default async function Layout({ children }: { children: React.ReactNode }) {
    await requireEncargadoPanelReady();

    const [compliance, plans] = await Promise.all([
        getComplianceServer(),
        getBillingPlansServer(),
    ]);

    return (
        <EncargadoLayoutClientShell
            initialCompliance={compliance}
            initialPlans={plans}
        >
            {children}
        </EncargadoLayoutClientShell>
    );
}
