import type { Metadata } from 'next';
import { createServerPage } from '@/lib/server/page/createServerPage';
import {
    getSucursalesCliente,
    getSucursalesPublicas,
} from '@/lib/server/queries/sucursales';
import { InitialDataProvider } from '@/lib/client/InitialDataContext';
import { UserSearchParamsProvider } from '@/lib/client/UserSearchParamsContext';
import ExplorarPageClient from './ExplorarPageClient';

export const metadata: Metadata = {
    title: 'Explorar comercios | Loopin',
    description: 'Descubrí y adherí comercios en Loopin',
};

type PageProps = {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ExplorarPage({ searchParams }: PageProps) {
    const { data, listParams } = await createServerPage({
        requiredRole: 'cliente',
        searchParams,
        listDefaults: { limite: 50 },
        loader: async ({ session }) => {
            const [sucursales, sucursalesCliente] = await Promise.all([
                getSucursalesPublicas(session!.token),
                getSucursalesCliente(session!.token),
            ]);
            return { sucursales, sucursalesCliente };
        },
    });

    return (
        <InitialDataProvider value={data}>
            <UserSearchParamsProvider
                listDefaults={{ limite: listParams.limite, search: listParams.search }}
            >
                <ExplorarPageClient />
            </UserSearchParamsProvider>
        </InitialDataProvider>
    );
}
