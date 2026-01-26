// components/dashboard/SimpleChart.tsx
import React from 'react';

interface SimpleChartProps {
    title: string;
    data: number[];
    labels: string[];
    color: string;
    height?: string;
}

export const SimpleChart: React.FC<SimpleChartProps> = ({
    title,
    data,
    labels,
    color,
    height = "h-64"
}) => {
    const maxValue = Math.max(...data);

    return (
        <div className="bg-white rounded-xl p-4 md:p-6 shadow-sm border border-gray-100">
            <h3 className="text-base md:text-lg font-semibold text-gray-900 mb-3 md:mb-15">{title}</h3>

            <div className="relative w-full" style={{ height: '200px' }}>
                <div className="flex items-end justify-between h-full pb-10 md:pb-12 space-x-1 md:space-x-2">
                    {data.map((value, index) => {
                        const barHeight = maxValue > 0 ? (value / maxValue) * 180 : 8;

                        return (
                            <div key={index} className="flex-1 flex flex-col items-center relative">
                                <div
                                    className="w-full bg-violet-500 rounded-t-md"
                                    style={{ height: `${barHeight}px`, minHeight: '8px' }}
                                />

                                <div className="absolute -bottom-6 md:-bottom-8 left-1/2 transform -translate-x-1/2 text-center">
                                    <span className="text-[10px] md:text-xs text-gray-400 block">{labels[index]}</span>
                                    <span className="text-[10px] md:text-xs font-medium text-gray-900 block">{value}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};