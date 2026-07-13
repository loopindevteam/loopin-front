import type { Metadata } from 'next';
import { createServerPage } from '@/lib/server/page/createServerPage';
import { getHistorialCanjesCliente } from '@/lib/server/queries/canjes-cliente';
import { InitialDataProvider } from '@/lib/client/InitialDataContext';
import { UserSearchParamsProvider } from '@/lib/client/UserSearchParamsContext';
import HistorialCanjesPageClient from './HistorialCanjesPageClient';

export const metadata: Metadata = {
    title: 'Historial de canjes | Loopin',
    description: 'Revisá todos tus canjes realizados',
};

type PageProps = {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function HistorialCanjesPage({ searchParams }: PageProps) {
    const { data: canjesCliente, listParams } = await createServerPage({
        requiredRole: 'cliente',
        searchParams,
        listDefaults: { limite: 50 },
        loader: ({ session }) =>
            getHistorialCanjesCliente(session!.token),
    });

    return (
        <InitialDataProvider value={{ canjesCliente }}>
            <UserSearchParamsProvider
                listDefaults={{ limite: listParams.limite, search: listParams.search }}
            >
                <HistorialCanjesPageClient />
            </UserSearchParamsProvider>
        </InitialDataProvider>
    );
}
