"use client";

import {
    Activity,
    TrendingUp,
    TrendingDown,
    Wallet,
    type LucideIcon,
} from "lucide-react";
import { cn } from "@/utils/utils";

interface HistorialTarjetaStatsProps {
    totalTransacciones: number;
    totalPuntos: number;
    totalCanjes: number;
    totalComprasAnuladas: number;
    saldoActual: number;
}

type StatTone = "success" | "info" | "danger" | "warning" | "brand";

const TONE_ICON: Record<StatTone, string> = {
    success:
        "border-[var(--lp-color-success-border)] bg-[var(--lp-color-success-surface)] text-[var(--lp-color-success)]",
    info: "border-[var(--lp-color-info-border)] bg-[var(--lp-color-info-surface)] text-[var(--lp-color-info)]",
    danger:
        "border-[var(--lp-color-danger-border)] bg-[var(--lp-color-danger-surface)] text-[var(--lp-color-danger)]",
    warning:
        "border-[var(--lp-color-warning-border)] bg-[var(--lp-color-warning-surface)] text-[var(--lp-color-warning)]",
    brand:
        "border-[var(--lp-brand-200)] bg-[var(--lp-color-action-secondary)] text-[var(--lp-color-action-primary)]",
};

function StatCard({
    icon: Icon,
    value,
    label,
    tone,
    compact = false,
    className,
}: {
    icon: LucideIcon;
    value: number | string;
    label: string;
    tone: StatTone;
    compact?: boolean;
    className?: string;
}) {
    return (
        <div
            className={cn(
                "rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] text-center",
                compact ? "p-3" : "p-4",
                className
            )}
        >
            <div className="mb-2 flex items-center justify-center">
                <span
                    className={cn(
                        "inline-flex items-center justify-center rounded-full border",
                        compact ? "size-7" : "size-8",
                        TONE_ICON[tone]
                    )}
                >
                    <Icon size={compact ? 14 : 16} strokeWidth={2} />
                </span>
            </div>
            <p
                className={cn(
                    "font-bold text-[var(--lp-color-text)]",
                    compact ? "text-lg" : "text-2xl"
                )}
            >
                {value}
            </p>
            <p
                className={cn(
                    "text-[var(--lp-color-text-secondary)]",
                    compact ? "text-xs" : "text-sm"
                )}
            >
                {label}
            </p>
        </div>
    );
}

export default function HistorialTarjetaStats({
    totalTransacciones,
    totalPuntos,
    totalCanjes,
    totalComprasAnuladas,
    saldoActual,
}: HistorialTarjetaStatsProps) {
    return (
        <>
            <div className="mb-6 hidden grid-cols-1 gap-4 sm:grid-cols-2 md:grid lg:grid-cols-5">
                <StatCard
                    icon={Activity}
                    value={totalTransacciones}
                    label="Total Movimientos"
                    tone="success"
                />
                <StatCard
                    icon={TrendingUp}
                    value={totalPuntos}
                    label="Puntos Ganados"
                    tone="info"
                />
                <StatCard
                    icon={TrendingDown}
                    value={totalCanjes}
                    label="Canjes Realizados"
                    tone="danger"
                />
                <StatCard
                    icon={Activity}
                    value={totalComprasAnuladas}
                    label="Compras Anuladas"
                    tone="warning"
                />
                <StatCard
                    icon={Wallet}
                    value={saldoActual}
                    label="Saldo Actual"
                    tone="brand"
                />
            </div>

            <div className="mb-6 grid grid-cols-2 gap-3 md:hidden">
                <StatCard
                    compact
                    icon={Activity}
                    value={totalTransacciones}
                    label="Movimientos"
                    tone="success"
                />
                <StatCard
                    compact
                    icon={TrendingUp}
                    value={totalPuntos}
                    label="Puntos"
                    tone="info"
                />
                <StatCard
                    compact
                    icon={TrendingDown}
                    value={totalCanjes}
                    label="Canjes"
                    tone="danger"
                />
                <StatCard
                    compact
                    icon={Wallet}
                    value={saldoActual}
                    label="Saldo"
                    tone="brand"
                />
                <StatCard
                    compact
                    className="col-span-2"
                    icon={Activity}
                    value={totalComprasAnuladas}
                    label="Compras Anuladas"
                    tone="warning"
                />
            </div>
        </>
    );
}
