import type { CodigoCliente } from '@/types/codigos';
import type { Tarjeta } from '@/types/canje';
import type { Sucursal } from '@/types/sucursal';
import type { Rubros } from '@/types/CategoriaProducto';
import type { ProductoApiResponse } from '@/types/product';
import { getRubros } from './categorias';
import { getCodigosActivosCliente } from './cupones-cliente';
import { getProductosCatalogoGeneral } from './productos-cliente';
import { getSucursalesCliente, getSucursalesPublicas } from './sucursales';
import { getTarjetasActivas } from './tarjetas';

export interface HomePageData {
    sucursales: Sucursal[];
    sucursalesCliente: Sucursal[];
    tarjetas: Tarjeta[];
    codigosActivos: CodigoCliente[];
    productos: ProductoApiResponse;
    rubros: Rubros[];
}

export async function getHomePageData(token: string): Promise<HomePageData> {
    const [
        sucursales,
        sucursalesCliente,
        tarjetas,
        codigosActivos,
        productos,
        rubros,
    ] = await Promise.all([
        getSucursalesPublicas(token),
        getSucursalesCliente(token),
        getTarjetasActivas(token),
        getCodigosActivosCliente(token),
        getProductosCatalogoGeneral(token),
        getRubros(token),
    ]);

    return {
        sucursales,
        sucursalesCliente,
        tarjetas,
        codigosActivos,
        productos,
        rubros,
    };
}
