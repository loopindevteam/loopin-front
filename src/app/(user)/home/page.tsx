import type { Metadata } from 'next';
import { createServerPage } from '@/lib/server/page/createServerPage';
import { getHomePageData } from '@/lib/server/queries/home';
import { UserSearchParamsProvider } from '@/lib/client/UserSearchParamsContext';
import HomePageClient from './HomePageClient';

export const metadata: Metadata = {
    title: 'Inicio | Loopin',
    description: 'Tu catálogo de productos, cupones y comercios favoritos',
};

type PageProps = {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function HomePage({ searchParams }: PageProps) {
    const { data, listParams } = await createServerPage({
        requiredRole: 'cliente',
        searchParams,
        listDefaults: { limite: 50 },
        loader: ({ session }) => getHomePageData(session!.token),
    });

    return (
        <UserSearchParamsProvider
            listDefaults={{ limite: listParams.limite, search: listParams.search }}
        >
            <HomePageClient initialData={data} />
        </UserSearchParamsProvider>
    );
}
