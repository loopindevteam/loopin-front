import type { Metadata } from 'next';
import { createServerPage } from '@/lib/server/page/createServerPage';
import { getPromocionesPublicas } from '@/lib/server/queries/promociones';
import PromocionesClient from './PromocionesClient';

export const metadata: Metadata = {
    title: 'Promociones | Loopin',
    description: 'Descubrí todas las promociones disponibles en Loopin',
};

type PageProps = {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function PromocionesPage({ searchParams }: PageProps) {
    const { data: initialCodigos } = await createServerPage({
        requiredRole: 'cliente',
        searchParams,
        listDefaults: { limite: 50 },
        loader: ({ session }) => getPromocionesPublicas(session!.token),
    });

    return <PromocionesClient initialCodigos={initialCodigos} />;
}
