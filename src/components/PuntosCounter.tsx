"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from '@tanstack/react-query';
import { StarIcon, Star } from "lucide-react";
import { m } from "framer-motion";
import type { Tarjeta } from "@/types/canje";
import type { Sucursal } from "@/types/sucursal";
import type { UltimoCanjePuntosCache } from "@/types/query-cache";

interface PuntosCounterProps {
    tarjetaActual: Tarjeta | null | undefined;
    restauranteSeleccionado: Sucursal | null | undefined;
    variant?: 'mobile' | 'desktop' | 'simple';
    className?: string;
    children?: (points: number) => React.ReactNode;
}

export default function PuntosCounter({
    tarjetaActual,
    restauranteSeleccionado,
    variant = 'simple',
    className = ""
}: PuntosCounterProps) {
    const queryClient = useQueryClient();
    const [points, setPoints] = useState(0);

    useEffect(() => {
        if (restauranteSeleccionado && tarjetaActual) {
            const puntosActuales = tarjetaActual.tar_puntos_disponibles || 0;

            const canjeData = queryClient.getQueryData<UltimoCanjePuntosCache>(['ultimo_canje_puntos']);
            const hayCanjeReciente = canjeData && (Date.now() - canjeData.timestamp < 3000);

            if (hayCanjeReciente && points > 0) {
                let current = points;
                const duration = 800;
                const decrement = (points - puntosActuales) / (duration / 16);

                const interval = setInterval(() => {
                    current -= decrement;
                    if (current <= puntosActuales) {
                        current = puntosActuales;
                        clearInterval(interval);
                        queryClient.removeQueries({ queryKey: ['ultimo_canje_puntos'] });
                    }
                    setPoints(Math.round(current));
                }, 16);

                return () => clearInterval(interval);
            }

            setPoints(puntosActuales);
        }
    }, [tarjetaActual, restauranteSeleccionado, queryClient, points]);

    if (variant === 'mobile') {
        return (
            <div className={`flex items-center gap-2 ${className}`}>
                <Star className="h-5 w-5 text-[var(--violet)]" fill="currentColor" />
                <span className="text-lg font-bold text-[var(--violet)]">{points}</span>
                <span className="text-sm text-gray-600">puntos</span>
            </div>
        );
    }

    if (variant === 'desktop') {
        return (
            <m.div
                className={`flex items-center gap-3 bg-white/90 backdrop-blur-sm rounded-full px-4 py-2 shadow-md ${className}`}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3 }}
            >
                <StarIcon className="h-6 w-6 text-[var(--violet)]" fill="currentColor" />
                <div className="flex flex-col">
                    <span className="text-2xl font-bold text-[var(--violet)] leading-none">{points}</span>
                    <span className="text-xs text-gray-500">puntos disponibles</span>
                </div>
            </m.div>
        );
    }

    return (
        <div className={`flex items-center gap-2 ${className}`}>
            <Star className="h-4 w-4 text-[var(--violet)]" fill="currentColor" />
            <span className="font-semibold text-[var(--violet)]">{points}</span>
        </div>
    );
}
