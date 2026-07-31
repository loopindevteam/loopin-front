import React, { useMemo, useState, useEffect } from "react";
import { type DashboardDateRange as DashboardDateRangeType } from "@/types/dashboardMetrics";
import {
    dashboardDateRangeForLastDays,
    type DashboardMetricsError,
} from "@/hooks/useDashboardMetrics";
import { Calendar } from "lucide-react";

const PRESETS = [
    { days: 5, label: "Últimos 5" },
    { days: 15, label: "Últimos 15" },
    { days: 30, label: "Últimos 30" },
] as const;

interface Props {
    range: DashboardDateRangeType;
    setRange: React.Dispatch<React.SetStateAction<DashboardDateRangeType>>;
    errorDates: DashboardMetricsError | null;
}

export const DashboardDateRange: React.FC<Props> = ({ range, setRange, errorDates }) => {
    const [localDesde, setLocalDesde] = useState(range.fecha_desde);
    const [localHasta, setLocalHasta] = useState(range.fecha_hasta);

    useEffect(() => {
        setLocalDesde(range.fecha_desde);
        setLocalHasta(range.fecha_hasta);
    }, [range]);

    const activePresetDays = useMemo(() => {
        for (const { days } of PRESETS) {
            const preset = dashboardDateRangeForLastDays(days);
            if (
                preset.fecha_desde === range.fecha_desde &&
                preset.fecha_hasta === range.fecha_hasta
            ) {
                return days;
            }
        }
        return null;
    }, [range]);

    const handleApply = () => {
        if (localDesde && localHasta && (localDesde !== range.fecha_desde || localHasta !== range.fecha_hasta)) {
            setRange({ fecha_desde: localDesde, fecha_hasta: localHasta });
        }
    };

    const handlePreset = (days: number) => {
        const next = dashboardDateRangeForLastDays(days);
        setLocalDesde(next.fecha_desde);
        setLocalHasta(next.fecha_hasta);
        setRange(next);
    };

    return (
        <div className="flex flex-col md:flex-row items-start md:items-center gap-2 relative">
            <div className="flex items-center gap-1.5 flex-wrap">
                {PRESETS.map(({ days, label }) => {
                    const active = activePresetDays === days;
                    return (
                        <button
                            key={days}
                            type="button"
                            onClick={() => handlePreset(days)}
                            aria-pressed={active}
                            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                                active
                                    ? "bg-[var(--violet)] text-white shadow-sm"
                                    : "bg-[var(--violet-0)]/60 text-[var(--violet)] border border-[var(--violet-0)] hover:bg-[var(--violet-0)]"
                            }`}
                        >
                            {label}
                        </button>
                    );
                })}
            </div>

            <div className="flex items-center gap-3 bg-[var(--violet-0)]/50 border border-[var(--violet-0)] rounded-2xl p-2 shadow-sm focus-within:ring-2 focus-within:ring-[var(--violet-200)] transition-all">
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

                <span className="text-[var(--violet-200)] text-sm font-black">-</span>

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
