import React, { useEffect, useState } from 'react';

interface StatItem {
    label: string;
    value: number;
    colorClass: string;
    bgClass: string;
    borderClass: string;
    textClass: string;
}

interface StatCardLongProps {
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    iconColor: string;
    items: StatItem[];
    animated?: boolean;
}

export const StatCardLong: React.FC<StatCardLongProps> = ({
    title,
    subtitle,
    icon,
    iconColor,
    items,
    animated = false
}) => {
    const [animatedValues, setAnimatedValues] = useState<number[]>(
        animated ? items.map(() => 0) : items.map(item => item.value)
    );
    const [isHovered, setIsHovered] = useState(false);

    // Animación de los números
    useEffect(() => {
        if (!animated) {
            setAnimatedValues(items.map(item => item.value));
            return;
        }

        const duration = 1800;
        const startTime = Date.now();

        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Función de easing más suave
            const easeOut = 1 - Math.pow(1 - progress, 4);

            const newValues = items.map(item =>
                Math.floor(0 + (item.value - 0) * easeOut)
            );

            setAnimatedValues(newValues);

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        const timeout = setTimeout(() => {
            requestAnimationFrame(animate);
        }, 200);

        return () => clearTimeout(timeout);
    }, [items, animated]);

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
                {/* Header */}
                <div className="flex items-center mb-8">
                    <div className={`relative w-16 h-16 rounded-2xl ${iconColor} flex items-center justify-center text-white 
                                   transform transition-all duration-500 group-hover:scale-110 group-hover:rotate-3 
                                   shadow-lg group-hover:shadow-xl mr-6`}>
                        <div className="transform transition-transform duration-300 group-hover:scale-110">
                            {icon}
                        </div>

                        {/* Pulso animado en hover */}
                        <div className={`absolute inset-0 rounded-2xl ${iconColor} animate-ping opacity-0 
                                       group-hover:opacity-20 transition-opacity duration-500`}></div>
                    </div>

                    <div>
                        <h3 className="text-2xl font-bold text-gray-700 mb-1 transition-colors duration-300 
                                     group-hover:text-gray-800">{title}</h3>
                        <p className="text-gray-500 transition-colors duration-300 
                                     group-hover:text-gray-600">{subtitle}</p>
                    </div>
                </div>

                {/* Grid de estadísticas */}
                <div className="grid grid-cols-3 gap-6">
                    {items.map((item, index) => (
                        <div key={index}
                            className={`group/item text-center p-6 rounded-xl ${item.bgClass} ${item.borderClass} 
                                        hover:shadow-lg transform transition-all duration-300 hover:scale-105 text-center`}
                            style={{ animationDelay: `${index * 150}ms` }}>

                            {/* Indicador circular */}
                            <div className={`w-4 h-4 rounded-full ${item.colorClass} mx-auto mb-4 transform 
                                           transition-all duration-300 group-hover/item:scale-125 group-hover/item:shadow-lg`}>
                            </div>

                            {/* Valor */}
                            <h4 className={`text-3xl font-bold ${item.textClass} mb-2 transition-all duration-300 
                                          group-hover/item:scale-105 ${animated ? 'animate-pulse' : ''}`}>
                                {animatedValues[index]?.toLocaleString() || 0}
                            </h4>

                            {/* Label */}
                            <p className={`${item.textClass} font-semibold transition-all duration-300 
                                         group-hover/item:text-opacity-80`}>
                                {item.label}
                            </p>

                            {/* Línea decorativa */}
                            <div className={`mt-3 h-1 ${item.colorClass} mx-auto rounded-full transform scale-x-0 
                                          group-hover/item:scale-x-100 transition-transform duration-300 w-12`}>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Línea decorativa animada */}
            <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent 
                           via-gray-200 to-transparent transform scale-x-0 group-hover:scale-x-100 
                           transition-transform duration-500 origin-center"></div>
        </div>
    );
};