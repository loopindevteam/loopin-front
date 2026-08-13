import type { Metadata } from 'next';

import { createServerPage } from '@/lib/server/page/createServerPage';
import { applyClientListParams } from '@/lib/server/page/applyClientListParams';
import { pickSearchParam, resolveSearchParams } from '@/lib/server/page/pickSearchParam';
import {
    getCuponesPromocionalesEncargado,
    getCuponesPuntosEncargado,
} from '@/lib/server/queries/cupones-encargado';
import { fetchAllProductosEncargado } from '@/lib/server/queries/productos';
import {
    cuponCategoryId,
    cuponSearchFields,
    cuponSortCompare,
    filterCuponesByTipo,
    unifyCupones,
} from '@/lib/lists/unifyCupones';
import { buildProductCategoryByName } from '@/lib/lists/productCategoryMap';
import type { TipoCuponView } from '@/types/codigos';
import CodigosPageClient from './CodigosPageClient';
import { parseEstadoCuponEncargado } from '@/components/features/coupons/cuponTableConstants';

export const metadata: Metadata = {
    title: 'Códigos | Loopin',
    description: 'Gestión de cupones promocionales y de puntos',
};

type PageProps = {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function parseTabParam(raw: string | undefined): TipoCuponView {
    if (raw === 'promocional' || raw === 'puntos' || raw === 'todos') return raw;
    return 'todos';
}

export default async function CodigosPage({ searchParams }: PageProps) {
    const resolved = await resolveSearchParams(searchParams);
    const estadoPromo = parseEstadoCuponEncargado(
        pickSearchParam(resolved, 'estadoPromo') ?? '1'
    );
    const estadoPuntos = parseEstadoCuponEncargado(
        pickSearchParam(resolved, 'estadoPuntos') ?? '1'
    );
    const tab = parseTabParam(pickSearchParam(resolved, 'tab') ?? undefined);

    const { data, listParams } = await createServerPage({
        requiredRole: 'encargado',
        searchParams,
        listDefaults: { limite: 15 },
        loader: async ({ session, listParams: params }) => {
            const token = session!.token;
            const [cuponesPromocionales, cuponesPuntos, productosAll] =
                await Promise.all([
                    getCuponesPromocionalesEncargado(token, estadoPromo),
                    getCuponesPuntosEncargado(token, estadoPuntos),
                    fetchAllProductosEncargado(token),
                ]);

            const productCatByName = buildProductCategoryByName(productosAll);

            const unified = filterCuponesByTipo(
                unifyCupones(
                    cuponesPromocionales.codigos_promocionales ?? [],
                    cuponesPuntos.codigos_puntos ?? []
                ),
                tab
            );

            const { items, paginacion } = applyClientListParams({
                items: unified,
                params,
                searchFields: cuponSearchFields,
                categoryField: (cupon) => cuponCategoryId(cupon, productCatByName),
                sortCompare: cuponSortCompare,
            });

            return {
                cuponesPromocionales,
                cuponesPuntos,
                productosEncargado: {
                    productos: productosAll,
                    mensaje: '',
                },
                productCatByName,
                tab,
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
        <CodigosPageClient
            initialData={data}
            listParams={listParams}
            estadoPromocional={estadoPromo}
            estadoPuntos={estadoPuntos}
        />
    );
}
