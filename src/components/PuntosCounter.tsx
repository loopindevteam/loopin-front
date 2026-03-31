"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from '@tanstack/react-query';
import { StarIcon, Star } from "lucide-react";
import { motion } from "framer-motion";

interface PuntosCounterProps {
    tarjetaActual: any; // Tipo de tarjeta
    restauranteSeleccionado: any; // Tipo de restaurante
    variant?: 'mobile' | 'desktop' | 'simple'; // Variantes de diseño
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

            // Verificar si hay un canje reciente
            const canjeData = queryClient.getQueryData(['ultimo_canje_puntos']) as any;
            const hayCanjeReciente = canjeData && (Date.now() - canjeData.timestamp < 3000);

            if (hayCanjeReciente && points > 0) {
                // DESCUENTO: Animar desde puntos actuales hacia nuevos puntos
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
                    setPoints(Math.floor(current));
                }, 16);

                return () => clearInterval(interval);
            } else {
                // CONTEO NORMAL: Animar desde 0 hacia arriba
                let start = 0;
                const duration = 1000;
                const increment = puntosActuales / (duration / 16);

                const interval = setInterval(() => {
                    start += increment;
                    if (start >= puntosActuales) {
                        start = puntosActuales;
                        clearInterval(interval);
                    }
                    setPoints(Math.floor(start));
                }, 16);

                return () => clearInterval(interval);
            }
        } else {
            setPoints(0);
        }
    }, [restauranteSeleccionado, tarjetaActual, queryClient]);

    // Variante mobile (header fijo)
    if (variant === 'mobile') {
        return (
            <motion.div
                className={`fixed top-0 left-1/2 -translate-x-1/2 w-[50%] max-w-md bg-[var(--violet)] rounded-b-3xl z-50 flex flex-col items-center justify-center shadow-xl pb-3 z-999 ${className}`}
                initial={{ opacity: 0, y: -60 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -60 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
            >
                <h4 className="mt-3 flex items-center gap-2 text-lg font-bold text-white">
                    <StarIcon className="h-3.5 w-3.5 text-yellow-300" />
                    <span>{points}</span> puntos
                </h4>
                <p className="text-xs text-white/90">
                    en {restauranteSeleccionado?.suc_nom}
                </p>
            </motion.div>
        );
    }

    // Variante desktop (card)
    if (variant === 'desktop') {
        return (
            <motion.div
                className={`rounded-xl bg-[var(--violet-50)] p-4 text-[var(--violet)] shadow-lg transition-all duration-200 hover:shadow-xl ${className}`}
                whileHover={{ y: -2 }}
            >
                <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--violet-200)]">
                        <Star className="h-5 w-5 text-white" fill="currentColor" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold">{points}</h3>
                        <p className="text-xs text-[var(--violet-200)]">Puntos disponibles</p>
                    </div>
                </div>
            </motion.div>
        );
    }

    // Variante simple (solo número)
    return (
        <span className={className}>
            {points}
        </span>
    );
}