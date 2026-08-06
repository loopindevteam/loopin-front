import EncargadoLayoutClientShell from './EncargadoLayoutClientShell';
import {
    getBillingPlansServer,
    getComplianceServer,
} from '@/lib/server/queries/business-features';
import { getTerminosEstadoServer } from '@/lib/server/queries/terminos';
import { requireEncargadoPanelReady } from '@/lib/server/auth/requireAuth';
import { logger } from '@/utils/logger';
import type { BillingPlansResponse } from '@/types/domain/billing';
import type { ComplianceResponse } from '@/types/domain/compliance';

async function softLoadTerminosRequiresAcceptance(token: string): Promise<boolean> {
    try {
        const terminosEstado = await getTerminosEstadoServer(token);
        return terminosEstado.data.requiere_aceptacion;
    } catch (error) {
        logger.error('Encargado layout: terminos estado soft-fail', error, {
            category: 'api',
        });
        // El gate cliente (`TermsAcceptanceGate`) vuelve a consultar TyC.
        return false;
    }
}

async function softLoadCompliance(): Promise<ComplianceResponse | undefined> {
    try {
        return await getComplianceServer();
    } catch (error) {
        logger.error('Encargado layout: compliance soft-fail', error, {
            category: 'api',
        });
        return undefined;
    }
}

async function softLoadPlans(): Promise<BillingPlansResponse | undefined> {
    try {
        return await getBillingPlansServer();
    } catch (error) {
        logger.error('Encargado layout: billing plans soft-fail', error, {
            category: 'api',
        });
        return undefined;
    }
}

export default async function Layout({ children }: { children: React.ReactNode }) {
    const session = await requireEncargadoPanelReady();

    const requiereAceptacion = await softLoadTerminosRequiresAcceptance(session.token);
    if (requiereAceptacion) {
        // No renderizar children: pueden hacer POST (compliance) y crashear el RSC.
        return (
            <EncargadoLayoutClientShell tycBlocked>
                <div className="min-h-dvh bg-gray-50" aria-hidden />
            </EncargadoLayoutClientShell>
        );
    }

    const [compliance, plans] = await Promise.all([
        softLoadCompliance(),
        softLoadPlans(),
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
