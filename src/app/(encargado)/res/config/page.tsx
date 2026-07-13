import type { Metadata } from 'next';
import { createServerPage } from '@/lib/server/page/createServerPage';
import { getComercioEncargado } from '@/lib/server/queries/comercio-encargado';
import {
    getBillingPlansServer,
    getComplianceServer,
} from '@/lib/server/queries/business-features';
import { pickSearchParam, resolveSearchParams } from '@/lib/server/page/pickSearchParam';
import { parseConfigTabParam } from '@/lib/business/plan';
import { InitialDataProvider } from '@/lib/client/InitialDataContext';
import ConfigPageClient from './ConfigPageClient';

export const metadata: Metadata = {
    title: 'Configuración | Loopin',
    description: 'Configuración del comercio y perfil encargado',
};

type PageProps = {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ConfigPage({ searchParams }: PageProps) {
    const resolved = await resolveSearchParams(searchParams);
    const _tab = parseConfigTabParam(pickSearchParam(resolved, 'tab') ?? undefined);

    const { data } = await createServerPage({
        requiredRole: 'encargado',
        searchParams,
        loader: async ({ session }) => {
            const token = session!.token;
            const [comercioEncargado, plans, compliance] = await Promise.all([
                getComercioEncargado(token),
                getBillingPlansServer(),
                getComplianceServer(),
            ]);
            return { comercioEncargado, plans, compliance, tab: _tab };
        },
    });

    return (
        <InitialDataProvider value={{ comercioEncargado: data.comercioEncargado }}>
            <ConfigPageClient />
        </InitialDataProvider>
    );
}
