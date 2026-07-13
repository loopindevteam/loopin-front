import React from "react";
import { type DashboardDateRange as DashboardDateRangeType } from "@/types/dashboardMetrics";
import { type DashboardMetricsError } from "@/hooks/useDashboardMetrics";
import { Calendar } from "lucide-react";
import { useSyncPropValue } from "@/hooks/useSyncPropValue";

interface Props {
    range: DashboardDateRangeType;
    setRange: React.Dispatch<React.SetStateAction<DashboardDateRangeType>>;
    errorDates: DashboardMetricsError | null;
}

export const DashboardDateRange: React.FC<Props> = ({ range, setRange, errorDates }) => {
    const [localDesde, setLocalDesde] = useSyncPropValue(range.fecha_desde);
    const [localHasta, setLocalHasta] = useSyncPropValue(range.fecha_hasta);

    const handleApply = () => {
        // Solo actualizar si cambiaron y son válidas
        if (localDesde && localHasta && (localDesde !== range.fecha_desde || localHasta !== range.fecha_hasta)) {
            setRange({ fecha_desde: localDesde, fecha_hasta: localHasta });
        }
    };

    return (
        <div className="flex flex-col md:flex-row items-start md:items-center gap-2 relative">
            <div className="flex items-center gap-3 bg-[var(--violet-0)]/50 border border-[var(--violet-0)] rounded-2xl p-2 shadow-sm focus-within:ring-2 focus-within:ring-[var(--violet-200)] transition-all">
                {/* Desde */}
                <div className="flex items-center gap-2 bg-white rounded-xl px-3 py-2 border border-transparent hover:border-[var(--violet-0)] transition-colors relative">
                    <Calendar size={18} className="text-[var(--violet)] flex-shrink-0" />
                    <input 
                        type="date"
                        value={localDesde}
                        onChange={(e) => setLocalDesde(e.target.value)}
                        onBlur={handleApply}
                        aria-label="Fecha desde"
                        className="bg-transparent text-sm w-[115px] outline-none text-[var(--violet)] font-bold relative z-10 [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:z-20 cursor-pointer"
                    />
                </div>
                
                {/* Divisor */}
                <span className="text-[var(--violet-200)] text-sm font-black">-</span>
                
                {/* Hasta */}
                <div className="flex items-center gap-2 bg-white rounded-xl px-3 py-2 border border-transparent hover:border-[var(--violet-0)] transition-colors relative">
                    <Calendar size={18} className="text-[var(--violet)] flex-shrink-0" />
                    <input 
                        type="date"
                        value={localHasta}
                        onChange={(e) => setLocalHasta(e.target.value)}
                        onBlur={handleApply}
                        aria-label="Fecha hasta"
                        className="bg-transparent text-sm w-[115px] outline-none text-[var(--violet)] font-bold relative z-10 [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:z-20 cursor-pointer"
                    />
                </div>
            </div>
            {errorDates?.status === 400 && (
                <span className="text-[var(--error-400)] text-xs font-medium animate-pulse">{errorDates.message}</span>
            )}
        </div>
    );
};
