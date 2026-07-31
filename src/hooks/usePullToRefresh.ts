"use client";
import { useEffect, useRef, useState, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { TABLE_REFRESH_SUCCESS_TOAST } from '@/components/table/tableRefreshConstants';

interface UsePullToRefreshOptions {
    threshold?: number;
    maxPull?: number;
    enabled?: boolean;
}

export const usePullToRefresh = ({
    threshold = 80,
    maxPull = 120,
    enabled = true
}: UsePullToRefreshOptions = {}) => {
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [pullDistance, setPullDistance] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    
    const queryClient = useQueryClient();
    const touchStartY = useRef<number>(0);
    const containerRef = useRef<HTMLDivElement>(null);
    const allowPull = useRef<boolean>(false);

    // Función global de refresh
    const handleGlobalRefresh = useCallback(async () => {
        try {
            setIsRefreshing(true);
            
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ['productos'] }),
                queryClient.invalidateQueries({ queryKey: ['tarjetas'] }),
                queryClient.invalidateQueries({ queryKey: ['sucursales-cliente'] }),
                queryClient.invalidateQueries({ queryKey: ['canjes-encargado'] }),
                queryClient.invalidateQueries({ queryKey: ['canjes-cliente'] }),
                queryClient.invalidateQueries({ queryKey: ['canjes-promocion'] }),
                queryClient.invalidateQueries({ queryKey: ['canjes-puntos'] }),
                queryClient.invalidateQueries({ queryKey: ['codigos'] }),
                queryClient.invalidateQueries({ queryKey: ['compras-historial'] }),
                queryClient.invalidateQueries({ queryKey: ['cupones'] }),
            ]);

            toast.success(TABLE_REFRESH_SUCCESS_TOAST, {
                duration: 2000,
                icon: '🔄'
            });
        } catch (error) {
            console.error('Error actualizando datos:', error);
            toast.error('Error al actualizar');
        } finally {
            // Animación de regreso
            setTimeout(() => {
                setIsRefreshing(false);
                setPullDistance(0);
                setIsDragging(false);
                allowPull.current = false;
            }, 500);
        }
    }, [queryClient]);

    // Verificar si se puede hacer pull
    const canPull = useCallback(() => {
        if (!enabled || isRefreshing) return false;
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        return scrollTop === 0;
    }, [enabled, isRefreshing]);

    // Touch Start
    const handleTouchStart = useCallback((e: TouchEvent) => {
        if (!canPull()) {
            allowPull.current = false;
            return;
        }
        
        touchStartY.current = e.touches[0].clientY;
        allowPull.current = true;
        setIsDragging(false);
    }, [canPull]);

    // Touch Move
    const handleTouchMove = useCallback((e: TouchEvent) => {
        // ✅ CLAVE: Solo procesar si explícitamente permitimos pull
        if (!allowPull.current || touchStartY.current === 0) return;

        const currentY = e.touches[0].clientY;
        const deltaY = currentY - touchStartY.current;

        // ✅ CLAVE: Solo prevenir default si es realmente un pull hacia abajo
        if (deltaY > 20 && canPull()) { // Aumentamos threshold a 20px
            setIsDragging(true);
            
            // SOLO AHORA prevenimos el scroll nativo
            e.preventDefault();
            
            // Calcular distancia con resistencia
            const distance = Math.min(deltaY * 0.4, maxPull); // Reducimos resistencia
            setPullDistance(distance);
        } else if (deltaY < -10) {
            // Si intenta scrollear hacia arriba, cancelar pull
            allowPull.current = false;
            setPullDistance(0);
            setIsDragging(false);
        }
    }, [canPull, maxPull]);

    // Touch End
    const handleTouchEnd = useCallback(async () => {
        if (!allowPull.current) {
            setPullDistance(0);
            setIsDragging(false);
            touchStartY.current = 0;
            return;
        }

        if (isDragging && pullDistance >= threshold && !isRefreshing) {
            await handleGlobalRefresh();
        } else {
            // Volver a posición inicial
            setPullDistance(0);
            setIsDragging(false);
        }

        touchStartY.current = 0;
        allowPull.current = false;
    }, [isDragging, pullDistance, threshold, isRefreshing, handleGlobalRefresh]);

    // Configurar event listeners
    useEffect(() => {
        const container = containerRef.current;
        if (!container || !enabled) return;

        // ✅ CLAVE: touchstart y touchend como passive, solo touchmove no-passive
        const passiveOptions = { passive: true };
        const activeOptions = { passive: false };

        container.addEventListener('touchstart', handleTouchStart, passiveOptions);
        container.addEventListener('touchmove', handleTouchMove, activeOptions);
        container.addEventListener('touchend', handleTouchEnd, passiveOptions);

        return () => {
            container.removeEventListener('touchstart', handleTouchStart);
            container.removeEventListener('touchmove', handleTouchMove);
            container.removeEventListener('touchend', handleTouchEnd);
        };
    }, [enabled, handleTouchStart, handleTouchMove, handleTouchEnd]);

    // Calcular valores para animaciones
    const progress = Math.min(pullDistance / threshold, 1);
    const opacity = progress;
    const scale = 0.8 + (progress * 0.3);
    const rotation = pullDistance * 1.5; // Reducimos rotación

    return {
        containerRef,
        pullDistance,
        isRefreshing,
        isDragging,
        progress,
        opacity,
        scale,
        rotation
    };
};