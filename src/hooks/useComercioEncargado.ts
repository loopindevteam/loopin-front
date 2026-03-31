"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { getComecioByEncargado } from "@/api/restaurantesFetch";
import { Sucursal, ComercioEncargadoResponse } from "@/types/sucursal";
import { logger } from "@/utils/logger";

const COMERCIO_STORAGE_KEY = "comercio_encargado_data";
export const COMERCIO_LOADED_EVENT = "comercio_loaded";

/** Una sola petición en vuelo para varias instancias del hook */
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
                logger.log("✅ Datos del comercio guardados y evento disparado");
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

export const useComercioData = () => {
    const { isAuthenticated, userRole, token } = useAuth();
    const [comercioData, setComercioData] = useState<Sucursal | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;

        const applySucursal = (s: Sucursal | null) => {
            if (!cancelled) {
                setComercioData(s);
                setLoading(false);
                setError(null);
            }
        };

        const fromStorage = readComercioFromStorage();
        if (fromStorage) {
            applySucursal(fromStorage);
        }

        const handleComercioLoaded = (e: Event) => {
            const data = (e as CustomEvent<ComercioEncargadoResponse>).detail;
            if (data?.sucursal) {
                applySucursal(data.sucursal);
            }
        };

        window.addEventListener(COMERCIO_LOADED_EVENT, handleComercioLoaded);

        const needsFetch =
            !fromStorage &&
            isAuthenticated &&
            userRole === "encargado" &&
            !!token;

        if (needsFetch) {
            setLoading(true);
            setError(null);
            fetchComercioSucursal(token!)
                .then((s) => {
                    if (!cancelled) applySucursal(s);
                })
                .catch((err: unknown) => {
                    if (!cancelled) {
                        setComercioData(null);
                        setLoading(false);
                        setError(err instanceof Error ? err.message : "Error al cargar el comercio");
                    }
                });
        } else if (!fromStorage) {
            setLoading(false);
        }

        return () => {
            cancelled = true;
            window.removeEventListener(COMERCIO_LOADED_EVENT, handleComercioLoaded);
        };
    }, [isAuthenticated, userRole, token]);

    return {
        comercioData,
        loading,
        error,
        clearComercioData: () => {
            localStorage.removeItem(COMERCIO_STORAGE_KEY);
            setComercioData(null);
        },
    };
};
