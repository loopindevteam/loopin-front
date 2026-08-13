import type { Metadata } from 'next';
import { createServerPage } from '@/lib/server/page/createServerPage';
import { getProductosEncargado } from '@/lib/server/queries/productos';
import ProductosPageClient from './ProductosPageClient';

export const metadata: Metadata = {
    title: 'Productos | Loopin',
    description: 'Gestión de productos del comercio',
};

type PageProps = {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ProductosPage({ searchParams }: PageProps) {
    const { data, listParams } = await createServerPage({
        requiredRole: 'encargado',
        searchParams,
        listDefaults: { limite: 20, maxLimite: 100 },
        loader: ({ session, listParams: params }) =>
            getProductosEncargado(session!.token, params),
    });

    return (
        <ProductosPageClient
            initialApiPage={data.apiPage}
            initialTableData={data.table}
            listParams={listParams}
        />
    );
}
