import type { Metadata } from 'next';
import { createServerPage } from '@/lib/server/page/createServerPage';
import {
    getCodigosActivosCliente,
    getCodigosInactivosCliente,
} from '@/lib/server/queries/cupones-cliente';
import { InitialDataProvider } from '@/lib/client/InitialDataContext';
import { UserSearchParamsProvider } from '@/lib/client/UserSearchParamsContext';
import { parseCuponesTabParam } from '@/lib/client/parseUserCatalogParams';
import { pickSearchParam, resolveSearchParams } from '@/lib/server/page/pickSearchParam';
import CuponesPageClient from './CuponesPageClient';

export const metadata: Metadata = {
    title: 'Cupones | Loopin',
    description: 'Tus cupones activos y canjeados',
};

type PageProps = {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function CuponesPage({ searchParams }: PageProps) {
    const resolved = await resolveSearchParams(searchParams);
    const tab = parseCuponesTabParam(pickSearchParam(resolved, 'tab'));

    const { data } = await createServerPage({
        requiredRole: 'cliente',
        searchParams,
        listDefaults: { limite: 50 },
        loader: async ({ session }) => {
            const token = session!.token;
            const [codigosActivos, codigosInactivos] = await Promise.all([
                getCodigosActivosCliente(token),
                getCodigosInactivosCliente(token),
            ]);
            return { codigosActivos, codigosInactivos, tab };
        },
    });

    return (
        <InitialDataProvider value={data}>
            <UserSearchParamsProvider listDefaults={{ limite: 50 }}>
                <CuponesPageClient />
            </UserSearchParamsProvider>
        </InitialDataProvider>
    );
}
