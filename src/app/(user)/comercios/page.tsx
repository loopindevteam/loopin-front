import type { Metadata } from 'next';
import { createServerPage } from '@/lib/server/page/createServerPage';
import { getSucursalesCliente } from '@/lib/server/queries/sucursales';
import { InitialDataProvider } from '@/lib/client/InitialDataContext';
import { UserSearchParamsProvider } from '@/lib/client/UserSearchParamsContext';
import ComerciosPageClient from './ComerciosPageClient';

export const metadata: Metadata = {
    title: 'Mis comercios | Loopin',
    description: 'Tus comercios adheridos en Loopin',
};

type PageProps = {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ComerciosPage({ searchParams }: PageProps) {
    const { data: sucursalesCliente, listParams } = await createServerPage({
        requiredRole: 'cliente',
        searchParams,
        listDefaults: { limite: 50 },
        loader: ({ session }) => getSucursalesCliente(session!.token),
    });

    return (
        <InitialDataProvider value={{ sucursalesCliente }}>
            <UserSearchParamsProvider
                listDefaults={{ limite: listParams.limite, search: listParams.search }}
            >
                <ComerciosPageClient />
            </UserSearchParamsProvider>
        </InitialDataProvider>
    );
}
