import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CuponService } from "@/services/cupon.service";
import { CodigoCliente, GenerarCodigoResponse } from "@/types/codigos";
import { Product } from "@/types/product";
import type { Tarjeta } from "@/types/canje";
import { STALE_CATALOG } from "@/lib/react-query/queryConfig";
import { logger } from "@/utils/logger";
import { useInitialData } from "@/lib/client/InitialDataContext";
import { generarCodigoClienteAction } from "@/actions/cliente/cupones";
import { unwrapActionResult } from "@/types/api/action-result";

type TarjetasQueryData = { tarjetas: Tarjeta[]; mensaje?: string };

// Instancia única del servicio
const cuponService = new CuponService();

export const useCodigoGenerado = (
    producto: Product | null,
    tipo: 'activos' | 'inactivos' | 'ambos' = 'activos',
    // Nuevos parámetros para códigos promocionales
    neg_id?: number | null,
    suc_id?: number | null,
    enableCodigosPromocionales: boolean = false,
    _autoGenerate: boolean = false,
    enableCuponesCumpleanos: boolean = false
) => {
    const [codigoResponse, setCodigoResponse] = useState<GenerarCodigoResponse | null>(null);
    const queryClient = useQueryClient();
    const clientInitial = useInitialData();

    // Query para códigos activos (por defecto)
    const {
        data: codigosActivos = [],
        isLoading: loadingActivos,
        error: errorCodigosQuery,
        refetch: refetchActivos
    } = useQuery({
        queryKey: ['codigos', 'activos'],
        queryFn: async () => await cuponService.getCodigosActivos(),
        enabled: tipo === 'activos' || tipo === 'ambos',
        initialData: clientInitial?.codigosActivos,
    });

    // Query para códigos inactivos (solo cuando se necesite)
    const {
        data: codigosInactivos = [],
        isLoading: loadingInactivos,
        refetch: refetchInactivos
    } = useQuery({
        queryKey: ['codigos', 'inactivos'],
        queryFn: async () => await cuponService.getCodigosInactivos(),
        enabled: tipo === 'inactivos' || tipo === 'ambos',
        initialData: clientInitial?.codigosInactivos,
    });

    // 🆕 Query para códigos promocionales por negocio y sucursal
    const {
        data: codigosPromocionales = [],
        isLoading: loadingPromocionales,
        error: errorPromocionales,
        refetch: refetchPromocionales
    } = useQuery({
        queryKey: ['codigos_promocionales', neg_id, suc_id],
        queryFn: async () => {
            if (!neg_id || !suc_id) {
                throw new Error('neg_id y suc_id son requeridos');
            }
            return await cuponService.getCodigosPromocionPorNegocioSucursal(neg_id, suc_id);
        },
        enabled: enableCodigosPromocionales && !!neg_id && !!suc_id,
        staleTime: STALE_CATALOG,
    });

    // 🎂 Query para cupones de cumpleaños
    const {
        data: cuponesCumpleanos = [],
        isLoading: loadingCumpleanos,
        error: errorCumpleanos,
        refetch: refetchCumpleanos
    } = useQuery({
        queryKey: ['cupones-cumpleanos-cliente'],
        queryFn: async () => {
            const result = await cuponService.getCuponesCumpleanosArray();
            // Si es un objeto vacío {}, convertir a array vacío []
            if (typeof result === 'object' && !Array.isArray(result)) {
                return [];
            }
            return result;
        },
        enabled: enableCuponesCumpleanos,
        staleTime: STALE_CATALOG,
    });

    // Mutation para generar código
    const generarCodigoMutation = useMutation({
        mutationFn: async (producto: Product) => {
            return unwrapActionResult(
                await generarCodigoClienteAction({
                    pro_id: producto.pro_id,
                    neg_id: producto.neg_id,
                    suc_id: producto.suc_id,
                })
            );
        },
        onSuccess: (data, productoUsado) => {
            setCodigoResponse(data);

            // Optimistic: descontar puntos ya en cache para feedback inmediato
            if (productoUsado?.pro_puntos_canje) {
                const puntos = Number(productoUsado.pro_puntos_canje) || 0;
                queryClient.setQueriesData<TarjetasQueryData>(
                    { queryKey: ['tarjetas'] },
                    (old) => {
                        if (!old?.tarjetas) return old;
                        return {
                            ...old,
                            tarjetas: old.tarjetas.map((t) =>
                                t.suc_id === productoUsado.suc_id &&
                                t.neg_id === productoUsado.neg_id
                                    ? {
                                          ...t,
                                          tar_puntos_disponibles: Math.max(
                                              0,
                                              (t.tar_puntos_disponibles || 0) - puntos
                                          ),
                                      }
                                    : t
                            ),
                        };
                    }
                );

                queryClient.setQueryData(['ultimo_canje_puntos'], {
                    puntos_descontados: puntos,
                    timestamp: Date.now(),
                });
            }

            // Revalidar catálogo cliente: códigos, tarjetas, productos (stock) y home feed
            void queryClient.invalidateQueries({ queryKey: ['codigos'] });
            void queryClient.invalidateQueries({ queryKey: ['productos'] });
            void queryClient.invalidateQueries({ queryKey: ['cliente', 'home-feed'] });
            // Refetch inmediato de puntos (credenciales / hero / counter)
            void queryClient.invalidateQueries({ queryKey: ['tarjetas'] });
            void queryClient.refetchQueries({ queryKey: ['tarjetas'] });
        },
        onError: (error) => {
            logger.error('Error al generar código', error, { category: 'api' });
        }
    });

    const cargarCodigosCliente = useCallback(async () => {
        await Promise.all([
            refetchActivos(),
            refetchInactivos()
        ]);
    }, [refetchActivos, refetchInactivos]);

    // 🆕 Función para cargar códigos promocionales
    const cargarCodigosPromocionales = useCallback(async () => {
        await refetchPromocionales();
    }, [refetchPromocionales]);

    // 🎂 Función para cargar cupones de cumpleaños
    const cargarCuponesCumpleanos = useCallback(async () => {
        await refetchCumpleanos();
    }, [refetchCumpleanos]);

    // Función para generar código manualmente (cuando el usuario confirme)
    const generarCodigoManual = useCallback(async (producto: Product) => {
        if (!producto) return;
        setCodigoResponse(null); // Limpiar código anterior
        await generarCodigoMutation.mutateAsync(producto);
    }, [generarCodigoMutation]);

    // Función para regenerar código
    const regenerarCodigo = useCallback(async () => {
        if (!producto) return;
        setCodigoResponse(null); // Limpiar código anterior
        await generarCodigoMutation.mutateAsync(producto);
    }, [producto, generarCodigoMutation]);

    // Función para limpiar código (usar al cerrar modal)
    const limpiarCodigo = useCallback(() => {
        setCodigoResponse(null);
    }, []);

    // Función para invalidar queries (para usar cuando se cierre el modal)
    const invalidarCodigos = useCallback(() => {
        queryClient.invalidateQueries({ queryKey: ['codigos', 'activos'] });
        queryClient.invalidateQueries({ queryKey: ['codigos', 'inactivos'] });
        // También invalidar códigos promocionales
        queryClient.invalidateQueries({ queryKey: ['codigos_promocionales'] });
        // 🎂 También invalidar cupones de cumpleaños
        queryClient.invalidateQueries({ queryKey: ['cupones-cumpleanos-cliente'] });
        // También invalidar tarjetas para asegurar que los puntos estén actualizados
        queryClient.invalidateQueries({ queryKey: ['tarjetas'] });
        // Limpiar código actual para próxima generación
        setCodigoResponse(null);
    }, [queryClient]);

    const loadingCodigos = tipo === 'activos' ? loadingActivos :
        tipo === 'inactivos' ? loadingInactivos :
            loadingActivos || loadingInactivos

    const getCodigoByCodigo = useCallback(async (codigo: string): Promise<CodigoCliente | null> => {
        try {
            const codigoEncontrado = codigosActivos.find(
                (cod) => cod.cod_publico === codigo && cod.cod_est === '1'
            );
            return codigoEncontrado || null;
        } catch (error) {
            logger.error('Error al obtener código', error, { category: 'api' });
            return null;
        }
    }, [codigosActivos]);

    return {
        // Generación de códigos (mantener nombres originales)
        codigoResponse,
        loading: generarCodigoMutation.isPending,
        error: generarCodigoMutation.error?.message || null,
        regenerarCodigo,
        generarCodigoManual,

        // Códigos del cliente (mantener nombres originales)
        codigosActivos,
        codigosInactivos,
        loadingCodigos,
        errorCodigos: errorCodigosQuery?.message || null,
        cargarCodigosCliente,
        invalidarCodigos,
        limpiarCodigo,
        getCodigoByCodigo,

        // 🆕 Códigos promocionales por negocio y sucursal
        codigosPromocionales,
        loadingPromocionales,
        errorPromocionales: errorPromocionales?.message || null,
        cargarCodigosPromocionales,

        // 🎂 Cupones de cumpleaños
        cuponesCumpleanos,
        loadingCumpleanos,
        errorCumpleanos: errorCumpleanos?.message || null,
        cargarCuponesCumpleanos,
    };
};