import React, { useEffect, useState } from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface BreakdownItem {
    label: string;
    value: number;
    color: string;
}

interface StatCardProps {
    title: string;
    value: string | number;
    change?: number;
    icon: React.ReactNode;
    color: string;
    subtitle?: string;
    animated?: boolean;
    breakdown?: {
        items: BreakdownItem[];
    };
}

export const StatCard: React.FC<StatCardProps> = ({
    title,
    value,
    change,
    icon,
    color,
    subtitle,
    animated = false,
    breakdown
}) => {
    const [displayValue, setDisplayValue] = useState(animated ? 0 : value);
    const [isHovered, setIsHovered] = useState(false);
    const isPositive = change && change > 0;
    const isNegative = change && change < 0;

    // Animación del número
    useEffect(() => {
        if (!animated || typeof value !== 'number') {
            setDisplayValue(value);
            return;
        }

        const startValue = 0;
        const endValue = value;
        const duration = 1800;
        const startTime = Date.now();

        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Función de easing más suave
            const easeOut = 1 - Math.pow(1 - progress, 4);
            const currentValue = Math.floor(startValue + (endValue - startValue) * easeOut);

            setDisplayValue(currentValue);

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        const timeout = setTimeout(() => {
            requestAnimationFrame(animate);
        }, 200);

        return () => clearTimeout(timeout);
    }, [value, animated]);

    return (
        <div
            className="group relative bg-white rounded-2xl p-8 shadow-lg border border-gray-100 
                       hover:shadow-2xl hover:border-gray-200 transition-all duration-500 
                       hover:-translate-y-1 overflow-hidden cursor-pointer"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Gradiente de fondo animado */}
            <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-gray-50/30 
                           opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            {/* Contenido principal */}
            <div className="relative z-10">
                {/* Header con icono y change */}
                <div className="flex items-center justify-between mb-6">
                    <div className={`relative w-16 h-16 rounded-2xl ${color} flex items-center justify-center text-white 
                                   transform transition-all duration-500 group-hover:scale-110 group-hover:rotate-3 
                                   shadow-lg group-hover:shadow-xl`}>
                        <div className="transform transition-transform duration-300 group-hover:scale-110">
                            {icon}
                        </div>

                        {/* Pulso animado en hover */}
                        <div className={`absolute inset-0 rounded-2xl ${color} animate-ping opacity-0 
                                       group-hover:opacity-20 transition-opacity duration-500`}></div>
                    </div>

                    {change !== undefined && (
                        <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-full text-sm font-medium
                                       transition-all duration-300 ${isPositive ? 'text-emerald-600 bg-emerald-50 border border-emerald-200' :
                                isNegative ? 'text-red-600 bg-red-50 border border-red-200' :
                                    'text-gray-500 bg-gray-50 border border-gray-200'
                            }`}>
                            {isPositive && <ArrowUpRight size={16} className="animate-bounce" />}
                            {isNegative && <ArrowDownRight size={16} className="animate-bounce" />}
                            <span className="font-semibold">{Math.abs(change)}%</span>
                        </div>
                    )}
                </div>

                {/* Valor principal */}
                <div className="mb-2">
                    <h3 className="text-4xl font-bold text-gray-900 mb-2 transition-all duration-500 
                                  group-hover:text-gray-800 tracking-tight">
                        <span className={`${animated ? 'animate-pulse' : ''}`}>
                            {typeof displayValue === 'number' ? displayValue.toLocaleString() : displayValue}
                        </span>
                    </h3>
                    <div className="space-y-1">
                        <p className="text-lg font-semibold text-gray-700 transition-colors duration-300 
                                     group-hover:text-gray-800">{title}</p>
                        {subtitle && (
                            <p className="text-sm text-gray-500 transition-colors duration-300 
                                         group-hover:text-gray-600">{subtitle}</p>
                        )}
                    </div>
                </div>

                {/* Breakdown mejorado */}
                {breakdown && breakdown.items.length > 0 && (
                    <div className="mt-6 pt-6 border-t border-gray-100 group-hover:border-gray-200 
                                   transition-colors duration-300">
                        <div className="space-y-3">
                            {breakdown.items.map((item, index) => (
                                <div key={index}
                                    className="flex items-center justify-between p-2 rounded-lg 
                                               hover:bg-gray-50 transition-all duration-200 group"
                                    style={{ animationDelay: `${index * 100}ms` }}>
                                    <div className="flex items-center space-x-3">
                                        <div className={`w-3 h-3 rounded-full ${item.color} transform 
                                                       transition-transform duration-200 group-hover:scale-125`}></div>
                                        <span className="text-sm font-medium text-gray-600 
                                                       group-hover:text-gray-800 transition-colors duration-200">
                                            {item.label}
                                        </span>
                                    </div>
                                    <span className="text-lg font-bold text-gray-900 transition-all duration-200 
                                                   group-hover:text-gray-800 group-hover:scale-105">
                                        {item.value.toLocaleString()}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Línea decorativa animada */}
            <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent 
                           via-gray-200 to-transparent transform scale-x-0 group-hover:scale-x-100 
                           transition-transform duration-500 origin-center"></div>
        </div>
    );
};