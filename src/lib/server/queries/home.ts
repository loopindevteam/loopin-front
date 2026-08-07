import type { CodigoCliente } from '@/types/codigos';
import type { Tarjeta } from '@/types/canje';
import type { Sucursal } from '@/types/sucursal';
import type { Rubros } from '@/types/CategoriaProducto';
import type { HomeFeedResponse } from '@/types/domain/home-feed';
import { getRubros } from './categorias';
import { getCodigosActivosCliente } from './cupones-cliente';
import { getHomeFeed } from './home-feed';
import { getSucursalesCliente, getSucursalesPublicas } from './sucursales';
import { getTarjetasActivas } from './tarjetas';

export interface HomePageData {
    sucursales: Sucursal[];
    sucursalesCliente: Sucursal[];
    tarjetas: Tarjeta[];
    codigosActivos: CodigoCliente[];
    /** Null when the feed request failed — client shows retry, never fake empty sections. */
    homeFeed: HomeFeedResponse | null;
    rubros: Rubros[];
}

export async function getHomePageData(token: string): Promise<HomePageData> {
    const [
        sucursales,
        sucursalesCliente,
        tarjetas,
        codigosActivos,
        homeFeedResult,
        rubros,
    ] = await Promise.all([
        getSucursalesPublicas(token),
        getSucursalesCliente(token),
        getTarjetasActivas(token),
        getCodigosActivosCliente(token),
        getHomeFeed(token).then(
            (feed) => ({ ok: true as const, feed }),
            () => ({ ok: false as const, feed: null })
        ),
        getRubros(token),
    ]);

    return {
        sucursales,
        sucursalesCliente,
        tarjetas,
        codigosActivos,
        homeFeed: homeFeedResult.ok ? homeFeedResult.feed : null,
        rubros,
    };
}
