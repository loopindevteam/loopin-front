import type { Metadata } from 'next';

import { createServerPage } from '@/lib/server/page/createServerPage';
import { applyClientListParams } from '@/lib/server/page/applyClientListParams';
import { pickSearchParam, resolveSearchParams } from '@/lib/server/page/pickSearchParam';
import {
    getCanjesEncargado,
    getCanjesPromocionEncargado,
    getCanjesPuntosEncargado,
} from '@/lib/server/queries/canjes-encargado';
import { fetchAllProductosEncargado } from '@/lib/server/queries/productos';
import {
    canjeCategoryId,
    canjeSearchFields,
    unifyCanjesForVista,
} from '@/lib/lists/unifyCanjes';
import { buildProductCategoryByName } from '@/lib/lists/productCategoryMap';
import type {
    HistorialCanjeEncargado,
    HistorialCanjePromocion,
    HistorialCanjePuntos,
    TipoHistorialCanje,
} from '@/types/canje';
import CanjesPageClient from './CanjesPageClient';

export const metadata: Metadata = {
    title: 'Canjes | Loopin',
    description: 'Historial y registro de canjes',
};

const VISTAS: TipoHistorialCanje[] = ['encargado', 'promocion', 'puntos'];

type PageProps = {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function CanjesPage({ searchParams }: PageProps) {
    const resolved = await resolveSearchParams(searchParams);
    const vistaRaw = pickSearchParam(resolved, 'vista') ?? 'encargado';
    const vista: TipoHistorialCanje = VISTAS.includes(vistaRaw as TipoHistorialCanje)
        ? (vistaRaw as TipoHistorialCanje)
        : 'encargado';

    const { data, listParams } = await createServerPage({
        requiredRole: 'encargado',
        searchParams,
        listDefaults: { limite: 15 },
        loader: async ({ session, listParams: params }) => {
            const token = session!.token;

            const [canjesRaw, productosAll] = await Promise.all([
                vista === 'encargado'
                    ? getCanjesEncargado(token)
                    : vista === 'promocion'
                      ? getCanjesPromocionEncargado(token)
                      : getCanjesPuntosEncargado(token),
                fetchAllProductosEncargado(token),
            ]);

            const productCatByName = buildProductCategoryByName(productosAll);

            const canjesEncargado: HistorialCanjeEncargado[] =
                vista === 'encargado'
                    ? (canjesRaw as { historial_canjes: HistorialCanjeEncargado[] }).historial_canjes
                    : [];
            const canjesPromocion: HistorialCanjePromocion[] =
                vista === 'promocion'
                    ? (canjesRaw as { historial_canjes: HistorialCanjePromocion[] }).historial_canjes
                    : [];
            const canjesPuntos: HistorialCanjePuntos[] =
                vista === 'puntos'
                    ? (canjesRaw as { historial_canjes: HistorialCanjePuntos[] }).historial_canjes
                    : [];

            const unified = unifyCanjesForVista(
                vista,
                canjesEncargado,
                canjesPromocion,
                canjesPuntos
            );

            const { items, paginacion } = applyClientListParams({
                items: unified,
                params,
                searchFields: canjeSearchFields,
                categoryField: (canje) => canjeCategoryId(canje, productCatByName),
            });

            return {
                canjesEncargado,
                canjesPromocion,
                canjesPuntos,
                vista,
                productCatByName,
                initialSlice: {
                    data: items,
                    paginacion: {
                        limite: paginacion.limite,
                        hay_mas: paginacion.hay_mas,
                        siguiente_cursor: paginacion.siguiente_cursor,
                        total: paginacion.total,
                        count: paginacion.count,
                    },
                },
            };
        },
    });

    return (
        <CanjesPageClient
            initialData={data}
            listParams={listParams}
            initialVista={vista}
        />
    );
}
