"use client";
import { useCanjesQueries, UseCanjesQueriesConfig, UseCanjesQueriesReturn } from '@/hooks/useCanjesQueries';
import { useCanjeValidacion, UseCanjeValidacionReturn } from '@/hooks/useCanjeValidacion';
import { useCanjeMutations, UseCanjeMutationsReturn } from '@/hooks/useCanjeMutations';

export type UseCanjesConfig = UseCanjesQueriesConfig;

export type UseCanjesReturn = UseCanjesQueriesReturn & UseCanjeValidacionReturn & UseCanjeMutationsReturn;

/**
 * Composición delgada de las 3 piezas del flujo de canjes:
 * - `useCanjesQueries`: las 4 queries (encargado/promocion/puntos/cliente), su unificación y el `tableConfig`.
 * - `useCanjeValidacion`: mutations de validación de código (paso 1).
 * - `useCanjeMutations`: mutations de canje (paso 2), atadas a `tipoVista` para invalidar la query correcta.
 *
 * Cada pieza es usable por separado si un consumidor solo necesita una parte (ver
 * `CuponPuntosComponent.tsx`, que solo usa `canjearCodigoPuntos`/`isCanjeandoPuntos` de
 * `useCanjeMutations`, sin las queries de tabla).
 */
export const useCanjes = (config: UseCanjesConfig = {}): UseCanjesReturn => {
    const queries = useCanjesQueries(config);
    const validacion = useCanjeValidacion();
    const mutations = useCanjeMutations({
        tipoVista: queries.tipoVista,
        onCanjeClienteSuccess: validacion.clearDatosValidacionCliente,
        onCanjePromocionSuccess: validacion.clearDatosValidacionPromocion,
    });

    return {
        ...queries,
        ...validacion,
        ...mutations,
    };
};
