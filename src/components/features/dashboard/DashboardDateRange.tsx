"use client";

import React, { useMemo } from "react";
import { type DashboardDateRange as DashboardDateRangeType } from "@/types/dashboardMetrics";
import {
    dashboardDateRangeForLastDays,
    type DashboardMetricsError,
} from "@/hooks/useDashboardMetrics";
import { Calendar } from "lucide-react";
import { useSyncPropValue } from "@/hooks/useSyncPropValue";
import { PANEL_CONTROL_RADIUS, panelToolbarBtnClass } from "@/lib/ui/panelChrome";
import { cn } from "@/utils/utils";

const PRESETS = [
    { days: 7, label: "Últimos 7" },
    { days: 15, label: "Últimos 15" },
    { days: 30, label: "Últimos 30" },
] as const;

interface Props {
    range: DashboardDateRangeType;
    setRange: React.Dispatch<React.SetStateAction<DashboardDateRangeType>>;
    errorDates: DashboardMetricsError | null;
}

export const DashboardDateRange: React.FC<Props> = ({ range, setRange, errorDates }) => {
    const [localDesde, setLocalDesde] = useSyncPropValue(range.fecha_desde);
    const [localHasta, setLocalHasta] = useSyncPropValue(range.fecha_hasta);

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
        if (
            localDesde &&
            localHasta &&
            (localDesde !== range.fecha_desde || localHasta !== range.fecha_hasta)
        ) {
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
        <div className="relative flex flex-col items-start gap-2 md:flex-row md:items-center">
            <div className="flex flex-wrap items-center gap-1.5">
                {PRESETS.map(({ days, label }) => {
                    const active = activePresetDays === days;
                    return (
                        <button
                            key={days}
                            type="button"
                            onClick={() => handlePreset(days)}
                            aria-pressed={active}
                            className={cn(
                                panelToolbarBtnClass(active ? "primary" : "quiet"),
                                "h-8 px-3 text-xs"
                            )}
                        >
                            {label}
                        </button>
                    );
                })}
            </div>

            <div
                className={cn(
                    "flex items-center gap-2 border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] p-1.5 shadow-sm",
                    "focus-within:ring-2 focus-within:ring-[var(--lp-color-focus)]",
                    PANEL_CONTROL_RADIUS
                )}
            >
                <label className="relative flex items-center gap-2 rounded-[var(--lp-radius-sm)] bg-[var(--lp-color-surface-subtle)] px-2.5 py-1.5">
                    <Calendar
                        size={16}
                        className="shrink-0 text-[var(--lp-color-action-primary)]"
                        aria-hidden
                    />
                    <input
                        type="date"
                        value={localDesde}
                        onChange={(e) => setLocalDesde(e.target.value)}
                        onBlur={handleApply}
                        aria-label="Fecha desde"
                        className="relative z-10 w-[115px] cursor-pointer bg-transparent text-sm font-medium text-[var(--lp-color-text)] outline-none [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:z-20"
                    />
                </label>

                <span className="text-sm font-medium text-[var(--lp-color-text-secondary)]">
                    –
                </span>

                <label className="relative flex items-center gap-2 rounded-[var(--lp-radius-sm)] bg-[var(--lp-color-surface-subtle)] px-2.5 py-1.5">
                    <Calendar
                        size={16}
                        className="shrink-0 text-[var(--lp-color-action-primary)]"
                        aria-hidden
                    />
                    <input
                        type="date"
                        value={localHasta}
                        onChange={(e) => setLocalHasta(e.target.value)}
                        onBlur={handleApply}
                        aria-label="Fecha hasta"
                        className="relative z-10 w-[115px] cursor-pointer bg-transparent text-sm font-medium text-[var(--lp-color-text)] outline-none [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:z-20"
                    />
                </label>
            </div>

            {errorDates?.status === 400 ? (
                <span className="animate-pulse text-xs font-medium text-[var(--lp-color-danger)]">
                    {errorDates.message}
                </span>
            ) : null}
        </div>
    );
};
