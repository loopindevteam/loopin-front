import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createServerPage } from '@/lib/server/page/createServerPage';
import { getRubros } from '@/lib/server/queries/categorias';
import { getProductosBySucursal } from '@/lib/server/queries/productos-cliente';
import {
    findSucursalByName,
    getSucursalesCliente,
    getSucursalesPublicas,
} from '@/lib/server/queries/sucursales';
import { getTarjetasActivas } from '@/lib/server/queries/tarjetas';
import { getCodigosActivosCliente } from '@/lib/server/queries/cupones-cliente';
import { InitialDataProvider } from '@/lib/client/InitialDataContext';
import { UserSearchParamsProvider } from '@/lib/client/UserSearchParamsContext';
import ComercioDetailPageClient from './ComercioDetailPageClient';

type PageProps = {
    params: Promise<{ name: string }>;
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { name } = await params;
    const decoded = decodeURIComponent(name).replace(/-/g, ' ');
    return {
        title: `${decoded} | Loopin`,
        description: `Productos y beneficios en ${decoded}`,
    };
}

export default async function ComercioDetailPage({ params, searchParams }: PageProps) {
    const { name } = await params;

    const { data, listParams } = await createServerPage({
        requiredRole: 'cliente',
        searchParams,
        listDefaults: { limite: 50 },
        loader: async ({ session }) => {
            const token = session!.token;
            const [sucursales, sucursalesCliente, tarjetas, rubros, codigosActivos] =
                await Promise.all([
                    getSucursalesPublicas(token),
                    getSucursalesCliente(token),
                    getTarjetasActivas(token),
                    getRubros(token),
                    getCodigosActivosCliente(token),
                ]);

            const sucursal =
                findSucursalByName(sucursalesCliente, name) ??
                findSucursalByName(sucursales, name);

            if (!sucursal) {
                return null;
            }

            const productosSucursal = await getProductosBySucursal(
                token,
                sucursal.neg_id,
                sucursal.suc_id
            );

            return {
                sucursales,
                sucursalesCliente,
                tarjetas,
                rubros,
                sucursal,
                productosSucursal,
                codigosActivos,
            };
        },
    });

    if (!data?.sucursal) {
        redirect('/comercios');
    }

    return (
        <InitialDataProvider
            value={{
                sucursales: data.sucursales,
                sucursalesCliente: data.sucursalesCliente,
                tarjetas: data.tarjetas,
                rubros: data.rubros,
                productosSucursal: data.productosSucursal,
                sucursal: data.sucursal,
                codigosActivos: data.codigosActivos,
            }}
        >
            <UserSearchParamsProvider
                listDefaults={{ limite: listParams.limite, search: listParams.search }}
            >
                <ComercioDetailPageClient sucursal={data.sucursal} />
            </UserSearchParamsProvider>
        </InitialDataProvider>
    );
}
