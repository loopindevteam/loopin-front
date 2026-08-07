'use client';

import { createContext, use, type ReactNode } from 'react';
import type { HistorialItem } from '@/api/endpoints/tarjeta';
import type {
    HistorialCanjeCliente,
    HistorialCanjeEncargado,
    HistorialCanjePromocion,
    HistorialCanjePuntos,
    Tarjeta,
} from '@/types/canje';
import type {
    ApiResponsePromocional,
    ApiResponsePuntos,
    CodigoCliente,
    CodigoPromocional,
} from '@/types/codigos';
import type { CategoriaProducto, Rubros } from '@/types/CategoriaProducto';
import type { ClienteApiResponse } from '@/types/clienteCompleto';
import type { HomeFeedResponse } from '@/types/domain/home-feed';
import type { ProductoApiResponse } from '@/types/product';
import type { ComercioEncargadoResponse, Sucursal } from '@/types/sucursal';
import type { ComprasHistorialResponse } from '@/types/venta';

export interface InitialData {
    sucursales?: Sucursal[];
    sucursalesCliente?: Sucursal[];
    tarjetas?: Tarjeta[];
    codigosActivos?: CodigoCliente[];
    codigosInactivos?: CodigoCliente[];
    canjesCliente?: HistorialCanjeCliente[];
    historialTarjeta?: HistorialItem[];
    rubros?: Rubros[];
    categorias?: CategoriaProducto[];
    productosGeneral?: ProductoApiResponse;
    productosSucursal?: ProductoApiResponse;
    productosEncargado?: ProductoApiResponse;
    homeFeed?: HomeFeedResponse | null;
    codigosPromocionalesSucursal?: CodigoPromocional[];
    sucursal?: Sucursal;
    /** Encargado */
    ventasHistorial?: ComprasHistorialResponse;
    cuponesPromocionales?: ApiResponsePromocional;
    cuponesPuntos?: ApiResponsePuntos;
    canjesEncargado?: HistorialCanjeEncargado[];
    canjesPromocion?: HistorialCanjePromocion[];
    canjesPuntos?: HistorialCanjePuntos[];
    clientesActivos?: ClienteApiResponse;
    comercioEncargado?: ComercioEncargadoResponse;
}

const InitialDataContext = createContext<InitialData | null>(null);

export function InitialDataProvider({
    value,
    children,
}: {
    value: InitialData;
    children: ReactNode;
}) {
    return (
        <InitialDataContext.Provider value={value}>
            {children}
        </InitialDataContext.Provider>
    );
}

export function useInitialData(): InitialData | null {
    return use(InitialDataContext);
}
