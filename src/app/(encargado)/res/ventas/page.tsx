import type { Metadata } from 'next';

import { createServerPage } from '@/lib/server/page/createServerPage';

import { getVentasEncargado } from '@/lib/server/queries/ventas';

import VentasPageClient from './VentasPageClient';

export const metadata: Metadata = {
    title: 'Ventas | Loopin',
    description: 'Historial y gestión de ventas',
};

type PageProps = {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function VentasPage({ searchParams }: PageProps) {
    const { data, listParams } = await createServerPage({
        requiredRole: 'encargado',
        searchParams,
        listDefaults: { limite: 20 },
        loader: ({ session, listParams: params }) =>
            getVentasEncargado(session!.token, params),
    });

    return (
        <VentasPageClient
            initialApiPage={data.apiPage}
            initialHistorial={data.historial}
            listParams={listParams}
        />
    );
}
