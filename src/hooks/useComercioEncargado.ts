"use client";

import { useCallback, useEffect, useReducer } from "react";
import { useAuth } from "@/hooks/useAuth";
import { getComecioByEncargado } from "@/api/restaurantesFetch";
import { Sucursal, ComercioEncargadoResponse } from "@/types/sucursal";
import { logger } from "@/utils/logger";
import { useInitialData } from "@/lib/client/InitialDataContext";

const COMERCIO_STORAGE_KEY = "comercio_encargado_data";
export const COMERCIO_LOADED_EVENT = "comercio_loaded";

let sharedFetch: Promise<Sucursal | null> | null = null;

function fetchComercioSucursal(token: string): Promise<Sucursal | null> {
    if (!sharedFetch) {
        sharedFetch = (async () => {
            try {
                const data: ComercioEncargadoResponse = await getComecioByEncargado(token);
                localStorage.setItem(COMERCIO_STORAGE_KEY, JSON.stringify(data));
                window.dispatchEvent(
                    new CustomEvent(COMERCIO_LOADED_EVENT, { detail: data })
                );
                return data.sucursal;
            } catch (error: unknown) {
                logger.error("❌ Error obteniendo datos del comercio:", error);
                throw error;
            } finally {
                sharedFetch = null;
            }
        })();
    }
    return sharedFetch;
}

function readComercioFromStorage(): Sucursal | null {
    try {
        const storedData = localStorage.getItem(COMERCIO_STORAGE_KEY);
        if (!storedData) return null;
        const parsedData: ComercioEncargadoResponse = JSON.parse(storedData);
        return parsedData.sucursal ?? null;
    } catch (error) {
        logger.error("❌ Error cargando datos del comercio:", error);
        localStorage.removeItem(COMERCIO_STORAGE_KEY);
        return null;
    }
}

type ComercioState = {
    comercioData: Sucursal | null;
    loading: boolean;
    error: string | null;
};

type ComercioAction =
    | { type: "apply"; sucursal: Sucursal | null }
    | { type: "loading" }
    | { type: "error"; message: string }
    | { type: "clear" };

function comercioReducer(state: ComercioState, action: ComercioAction): ComercioState {
    switch (action.type) {
        case "apply":
            return { comercioData: action.sucursal, loading: false, error: null };
        case "loading":
            return { ...state, loading: true, error: null };
        case "error":
            return { comercioData: null, loading: false, error: action.message };
        case "clear":
            return { comercioData: null, loading: false, error: null };
        default:
            return state;
    }
}

export const useComercioData = () => {
    const { isAuthenticated, userRole, token } = useAuth();
    const clientInitial = useInitialData();
    const prefetched = clientInitial?.comercioEncargado?.sucursal ?? null;
    const [state, dispatch] = useReducer(comercioReducer, {
        comercioData: prefetched,
        loading: !prefetched,
        error: null,
    });

    useEffect(() => {
        if (prefetched) {
            localStorage.setItem(
                COMERCIO_STORAGE_KEY,
                JSON.stringify(clientInitial!.comercioEncargado)
            );
            dispatch({ type: "apply", sucursal: prefetched });
        }
    }, [prefetched, clientInitial]);

    useEffect(() => {
        let cancelled = false;

        const applySucursal = (s: Sucursal | null) => {
            if (!cancelled) {
                dispatch({ type: "apply", sucursal: s });
            }
        };

        const handleComercioLoaded = (e: Event) => {
            const data = (e as CustomEvent<ComercioEncargadoResponse>).detail;
            if (data?.sucursal) {
                applySucursal(data.sucursal);
            }
        };

        window.addEventListener(COMERCIO_LOADED_EVENT, handleComercioLoaded);

        if (!prefetched) {
            const fromStorage = readComercioFromStorage();
            if (fromStorage) {
                applySucursal(fromStorage);
            }

            const needsFetch =
                !fromStorage &&
                isAuthenticated &&
                userRole === "encargado" &&
                !!token;

            if (needsFetch) {
                dispatch({ type: "loading" });
                fetchComercioSucursal(token!)
                    .then((s) => {
                        if (!cancelled) applySucursal(s);
                    })
                    .catch((err: unknown) => {
                        if (!cancelled) {
                            dispatch({
                                type: "error",
                                message:
                                    err instanceof Error
                                        ? err.message
                                        : "Error al cargar el comercio",
                            });
                        }
                    });
            } else if (!fromStorage) {
                dispatch({ type: "apply", sucursal: null });
            }
        }

        return () => {
            cancelled = true;
            window.removeEventListener(COMERCIO_LOADED_EVENT, handleComercioLoaded);
        };
    }, [isAuthenticated, userRole, token, prefetched]);

    const refetchComercio = useCallback(async () => {
        if (!token || userRole !== "encargado") return null;
        localStorage.removeItem(COMERCIO_STORAGE_KEY);
        dispatch({ type: "loading" });
        try {
            const sucursal = await fetchComercioSucursal(token);
            dispatch({ type: "apply", sucursal });
            return sucursal;
        } catch (err: unknown) {
            dispatch({
                type: "error",
                message:
                    err instanceof Error
                        ? err.message
                        : "Error al cargar el comercio",
            });
            return null;
        }
    }, [token, userRole]);

    return {
        comercioData: state.comercioData,
        loading: state.loading,
        error: state.error,
        refetchComercio,
        clearComercioData: () => {
            localStorage.removeItem(COMERCIO_STORAGE_KEY);
            dispatch({ type: "clear" });
        },
    };
};
