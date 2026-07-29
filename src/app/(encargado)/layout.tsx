import EncargadoLayoutClientShell from './EncargadoLayoutClientShell';
import {
    getBillingPlansServer,
    getComplianceServer,
} from '@/lib/server/queries/business-features';
import { getTerminosEstadoServer } from '@/lib/server/queries/terminos';
import { requireEncargadoPanelReady } from '@/lib/server/auth/requireAuth';

export default async function Layout({ children }: { children: React.ReactNode }) {
    const session = await requireEncargadoPanelReady();

    const terminosEstado = await getTerminosEstadoServer(session.token);
    if (terminosEstado.data.requiere_aceptacion) {
        // No renderizar children: pueden hacer POST (compliance) y crashear el RSC.
        return (
            <EncargadoLayoutClientShell tycBlocked>
                <div className="min-h-dvh bg-gray-50" aria-hidden />
            </EncargadoLayoutClientShell>
        );
    }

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
