"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { getComecioByEncargado } from "@/api/restaurantesFetch";
import { Sucursal, ComercioEncargadoResponse } from "@/types/sucursal";
import { logger } from "@/utils/logger";

const COMERCIO_STORAGE_KEY = 'comercio_encargado_data';
const COMERCIO_LOADED_EVENT = 'comercio_loaded';

export const useComercioEncargado = () => {
    const { isAuthenticated, userRole, token } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (isAuthenticated && userRole === 'encargado' && token) {
            const fetchComercioData = async () => {
                setLoading(true);
                setError(null);
                
                try {
                    const data: ComercioEncargadoResponse = await getComecioByEncargado(token);
                    localStorage.setItem(COMERCIO_STORAGE_KEY, JSON.stringify(data));
                    
                    // Disparar evento personalizado para notificar que los datos están listos
                    window.dispatchEvent(new CustomEvent(COMERCIO_LOADED_EVENT, { 
                        detail: data 
                    }));
                    
                    logger.log('✅ Datos del comercio guardados y evento disparado');
                } catch (error: any) {
                    logger.error('❌ Error obteniendo datos del comercio:', error);
                    setError(error.message || 'Error al obtener datos del comercio');
                } finally {
                    setLoading(false);
                }
            };

            fetchComercioData();
        }
    }, [isAuthenticated, userRole, token]);

    return {
        loading,
        error
    };
};

export const useComercioData = () => {
    const [comercioData, setComercioData] = useState<Sucursal | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Función para cargar datos desde localStorage
        const loadFromStorage = () => {
            try {
                const storedData = localStorage.getItem(COMERCIO_STORAGE_KEY);
                
                if (storedData) {
                    const parsedData: ComercioEncargadoResponse = JSON.parse(storedData);
                    setComercioData(parsedData.sucursal);
                    setLoading(false);
                    logger.log('✅ Comercio cargado desde localStorage:', parsedData.sucursal);
                    return true;
                }
                return false;
            } catch (error) {
                logger.error('❌ Error cargando datos del comercio:', error);
                localStorage.removeItem(COMERCIO_STORAGE_KEY);
                return false;
            }
        };

        // Intentar cargar desde localStorage primero
        const loaded = loadFromStorage();
        
        // Si no hay datos en localStorage, esperar el evento
        if (!loaded) {
            logger.log('⏳ Esperando datos del comercio...');
        }

        // Escuchar el evento personalizado cuando se cargan los datos
        const handleComercioLoaded = (e: CustomEvent) => {
            logger.log('🔄 Evento de comercio recibido');
            const data = e.detail as ComercioEncargadoResponse;
            setComercioData(data.sucursal);
            setLoading(false);
        };

        window.addEventListener(COMERCIO_LOADED_EVENT, handleComercioLoaded as EventListener);
        
        return () => {
            window.removeEventListener(COMERCIO_LOADED_EVENT, handleComercioLoaded as EventListener);
        };
    }, []);

    return {
        comercioData,
        loading,
        clearComercioData: () => {
            localStorage.removeItem(COMERCIO_STORAGE_KEY);
            setComercioData(null);
        }
    };
};