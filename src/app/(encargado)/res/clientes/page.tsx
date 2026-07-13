import type { Metadata } from 'next';

import { createServerPage } from '@/lib/server/page/createServerPage';
import { pickSearchParam, resolveSearchParams } from '@/lib/server/page/pickSearchParam';
import { getClientesEncargado } from '@/lib/server/queries/clientes-encargado';
import ClientesPageClient from './ClientesPageClient';

export const metadata: Metadata = {
    title: 'Clientes | Loopin',
    description: 'Gestión de clientes del comercio',
};

type PageProps = {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ClientesPage({ searchParams }: PageProps) {
    const resolved = await resolveSearchParams(searchParams);
    const activos = pickSearchParam(resolved, 'activos') !== '0';

    const { data: clientesActivos, listParams } = await createServerPage({
        requiredRole: 'encargado',
        searchParams,
        listDefaults: { limite: 15 },
        loader: ({ session }) =>
            getClientesEncargado(session!.token, activos),
    });

    return (
        <ClientesPageClient
            initialData={clientesActivos}
            listParams={listParams}
            activos={activos}
        />
    );
}
