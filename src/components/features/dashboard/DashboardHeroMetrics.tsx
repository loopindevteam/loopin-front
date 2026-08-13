import React from "react";
import { m } from "framer-motion";
import { Wallet, Users, TrendingUp } from "lucide-react";
import { formatDashboardMoney } from "@/lib/business/dashboard/formatDashboardMoney";

interface Props {
    montoGenerado: number;
    montoRecurrentes: number;
    recurrentesPct: number;
}

export const DashboardHeroMetrics: React.FC<Props> = ({
    montoGenerado,
    montoRecurrentes,
    recurrentesPct,
}) => {
    return (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:gap-4">
            <m.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                className="relative flex flex-col justify-between overflow-hidden rounded-[var(--lp-radius-lg)] p-6 text-white shadow-[var(--lp-shadow-md)] md:col-span-8"
                style={{ background: "var(--lp-gradient-brand)" }}
            >
                <svg
                    className="pointer-events-none absolute bottom-0 left-0 h-2/3 w-full opacity-30"
                    preserveAspectRatio="none"
                    viewBox="0 0 400 100"
                    aria-hidden
                >
                    <path
                        d="M0,100 L0,60 C50,40 100,80 150,50 C200,20 250,70 300,40 C350,10 380,30 400,20 L400,100 Z"
                        fill="url(#hero-gradient)"
                    />
                    <defs>
                        <linearGradient id="hero-gradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
                            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                        </linearGradient>
                    </defs>
                </svg>

                <h2 className="relative z-10 mb-2 flex w-max items-center gap-2 text-base font-medium text-white">
                    <Wallet size={20} aria-hidden />
                    Monto generado total
                </h2>
                <div className="relative z-10 mt-auto flex items-end justify-between">
                    <div className="text-4xl font-semibold leading-none tracking-tight md:text-5xl lg:text-6xl">
                        {formatDashboardMoney(montoGenerado)}
                    </div>
                    <div className="flex items-center gap-1 rounded-[var(--lp-radius-md)] bg-white/20 px-3 py-1.5 text-sm font-semibold backdrop-blur-md">
                        <TrendingUp size={16} aria-hidden /> +12%
                    </div>
                </div>
            </m.div>

            <m.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="relative flex flex-col justify-between overflow-hidden rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] p-5 shadow-[var(--lp-shadow-sm)] md:col-span-4"
            >
                <h3 className="relative z-10 flex items-center gap-2 text-base font-medium text-[var(--lp-color-action-primary)]">
                    <Users size={18} strokeWidth={2} aria-hidden />
                    Ingresos recurrentes
                </h3>
                <div className="relative z-10 my-2 text-3xl font-semibold tracking-tight text-[var(--lp-color-text)] md:text-4xl">
                    {formatDashboardMoney(montoRecurrentes)}
                </div>

                <div className="relative z-10 mt-auto flex flex-col gap-2">
                    <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--lp-color-surface-subtle)]">
                        <div
                            className="h-full rounded-full bg-[var(--lp-color-action-primary)] transition-all duration-1000"
                            style={{ width: `${recurrentesPct}%` }}
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="whitespace-nowrap text-sm font-semibold text-[var(--lp-color-action-primary)]">
                            {recurrentesPct.toFixed(1)}%
                        </div>
                        <span className="truncate text-xs font-medium uppercase tracking-wider text-[var(--lp-color-text-secondary)]">
                            del monto total
                        </span>
                    </div>
                </div>
            </m.div>
        </div>
    );
};
