import React, { useEffect, useState } from 'react';

interface PieChartData {
    label: string;
    value: number;
    color: string;
    bgColor: string;
}

interface AnimatedPieChartProps {
    title: string;
    subtitle?: string;
    data: PieChartData[];
    size?: number;
    strokeWidth?: number;
    animated?: boolean;
    total?: number;
}

export const AnimatedPieChart: React.FC<AnimatedPieChartProps> = ({
    title,
    subtitle,
    data,
    size = 200,
    strokeWidth = 20,
    animated = true,
    total = 0
}) => {
    const [animatedValues, setAnimatedValues] = useState<number[]>(
        animated ? data.map(() => 0) : data.map(item => item.value)
    );
    const [isHovered, setIsHovered] = useState(false);

    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const center = size / 2;

    // Animación de los valores
    useEffect(() => {
        if (!animated) {
            setAnimatedValues(data.map(item => item.value));
            return;
        }

        const duration = 2000;
        const startTime = Date.now();

        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Función de easing suave
            const easeOut = 1 - Math.pow(1 - progress, 3);

            const newValues = data.map(item =>
                item.value * easeOut
            );

            setAnimatedValues(newValues);

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        const timeout = setTimeout(() => {
            requestAnimationFrame(animate);
        }, 300);

        return () => clearTimeout(timeout);
    }, [data, animated]);

    // Calcular los arcos del gráfico
    let currentAngle = -90; // Empezar desde arriba
    const arcs = animatedValues.map((value, index) => {
        const percentage = value;
        const strokeDasharray = `${(percentage / 100) * circumference} ${circumference}`;
        const strokeDashoffset = -currentAngle * (circumference / 360);

        const arc = {
            strokeDasharray,
            strokeDashoffset,
            color: data[index].color,
            percentage: value
        };

        currentAngle += (percentage / 100) * 360;
        return arc;
    });

    return (
        <div
            className="group bg-white rounded-2xl p-8 shadow-lg border border-gray-100 
                       hover:shadow-2xl hover:border-gray-200 transition-all duration-500 
                       hover:-translate-y-1 overflow-hidden cursor-pointer h-full"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Gradiente de fondo animado */}
            <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-gray-50/30 
                           opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            <div className="relative z-10">
                {/* Header */}
                <div className="text-center mb-8">
                    <h3 className="text-2xl font-bold text-gray-900 mb-2 transition-colors duration-300 
                                 group-hover:text-gray-800">{title}</h3>
                    {subtitle && (
                        <p className="text-gray-500 transition-colors duration-300 
                                     group-hover:text-gray-600">{subtitle}</p>
                    )}
                </div>

                {/* Gráfico de torta */}
                <div className="flex items-center justify-center mb-8">
                    <div className="relative">
                        <svg
                            width={size}
                            height={size}
                            className="transform -rotate-90 transition-transform duration-500 group-hover:scale-105"
                        >
                            {/* Círculo de fondo */}
                            <circle
                                cx={center}
                                cy={center}
                                r={radius}
                                fill="none"
                                stroke="#f3f4f6"
                                strokeWidth={strokeWidth}
                                className="transition-all duration-300"
                            />

                            {/* Arcos del gráfico */}
                            {arcs.map((arc, index) => (
                                <circle
                                    key={index}
                                    cx={center}
                                    cy={center}
                                    r={radius}
                                    fill="none"
                                    stroke={arc.color}
                                    strokeWidth={strokeWidth}
                                    strokeDasharray={arc.strokeDasharray}
                                    strokeDashoffset={arc.strokeDashoffset}
                                    strokeLinecap="round"
                                    className="transition-all duration-1000 ease-out hover:brightness-110"
                                    style={{
                                        transformOrigin: `${center}px ${center}px`,
                                    }}
                                />
                            ))}
                        </svg>

                        {/* Texto central */}
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="text-center">
                                {/* En el componente AnimatedPieChart, cambiar: */}
                                <div className="text-3xl font-bold text-gray-900 transition-all duration-300 group-hover:scale-110">
                                    {total}
                                </div>
                                <div className="text-sm text-gray-500 font-medium">Canjes</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Leyenda */}
                <div className="space-y-4">
                    {data.map((item, index) => (
                        <div key={index}
                            className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 
                                       transition-all duration-200 group/item"
                            style={{ animationDelay: `${index * 200}ms` }}>
                            <div className="flex items-center space-x-3">
                                <div
                                    className="w-4 h-4 rounded-full transform transition-all duration-200 
                                             group-hover/item:scale-125 group-hover/item:shadow-lg"
                                    style={{ backgroundColor: item.color }}
                                ></div>
                                <span className="font-medium text-gray-700 transition-colors duration-200 
                                               group-hover/item:text-gray-900">
                                    {item.label}
                                </span>
                            </div>
                            <div className="text-right">
                                <div className="text-xl font-bold text-gray-900 transition-all duration-200 
                                               group-hover/item:scale-105">
                                    {animatedValues[index]?.toFixed(1) || 0}%
                                </div>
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