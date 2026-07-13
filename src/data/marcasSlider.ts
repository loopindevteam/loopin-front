import { useState, useEffect, useMemo } from 'react';
import { Sucursal } from '@/types/sucursal';

// Función para obtener sucursales para el slider
const getSucursalesParaSlider = (sucursales: Sucursal[] = []) => {
    if (!sucursales || sucursales.length === 0) {
        return [];
    }

    // Filtra las sucursales que tengan foto y estén activas
    const sucursalesConFoto = sucursales.filter(
        (sucursal) => sucursal.suc_url_foto
    );

    // Si no hay suficientes sucursales con foto, duplica el array para que el loop sea continuo
    if (sucursalesConFoto.length < 3) {
        return [...sucursalesConFoto, ...sucursalesConFoto, ...sucursalesConFoto];
    }

    // Si hay muchas sucursales, toma solo las primeras para evitar saturar la UI
    const sucursalesLimitadas = sucursalesConFoto.slice(0, 12);

    // Duplica el array para crear un loop infinito suave
    return [...sucursalesLimitadas, ...sucursalesLimitadas];
};

// Función para rotar/mezclar las sucursales periódicamente
const mezclarSucursales = (sucursales: Sucursal[] = []) => {
    if (!sucursales || sucursales.length === 0) {
        return [];
    }

    const sucursalesCopia = [...sucursales];

    // Algoritmo Fisher-Yates para mezclar el array
    for (let i = sucursalesCopia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [sucursalesCopia[i], sucursalesCopia[j]] = [sucursalesCopia[j], sucursalesCopia[i]];
    }

    return getSucursalesParaSlider(sucursalesCopia);
};

export const useSucursalesSlider = (sucursales: Sucursal[] = [], intervalTime = 15000) => {
    const baseSlider = useMemo(
        () => (sucursales.length > 0 ? getSucursalesParaSlider(sucursales) : []),
        [sucursales]
    );
    const [shuffleTick, setShuffleTick] = useState(0);

    useEffect(() => {
        if (sucursales.length === 0) return;

        const interval = setInterval(() => {
            setShuffleTick((tick) => tick + 1);
        }, intervalTime);

        return () => clearInterval(interval);
    }, [sucursales, intervalTime]);

    return useMemo(() => {
        if (shuffleTick === 0) return baseSlider;
        return mezclarSucursales(sucursales);
    }, [baseSlider, shuffleTick, sucursales]);
};
