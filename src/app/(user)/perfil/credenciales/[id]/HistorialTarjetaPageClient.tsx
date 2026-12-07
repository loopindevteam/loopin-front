"use client";

import { useMemo, useState } from "react";
import BackButton from "@/components/ui/buttons/BackButton";
import GradientCard from "@/components/GradientCard";
import MobileLayout from "@/components/layouts/MobileLayout";
import Section from "@/components/Section";
import { useHistorialTarjeta } from "@/hooks/useHistorialTarjeta";
import { useTarjetas } from "@/hooks/useTarjetas";
import { CreditCard, Search } from "lucide-react";
import Input from "@/components/ui/inputs/Input";
import HeroLayout from "@/components/layouts/HeroLayout";
import HistorialTarjetaStats from "@/app/(user)/perfil/credenciales/[id]/HistorialTarjetaStats";
import HistorialTarjetaTransactionList from "@/app/(user)/perfil/credenciales/[id]/HistorialTarjetaTransactionList";
import { CommerceLogo } from "@/components/ui/CommerceLogo";
import { buildCommerceBrandStyle } from "@/lib/business/brand";
import { formatPuntosEnteros, getTipoTransaccion } from "@/utils/utils";

interface HistorialTarjetaPageClientProps {
    tarjetaId: number;
}

export default function HistorialTarjetaPageClient({
    tarjetaId,
}: HistorialTarjetaPageClientProps) {
    const [searchTerm, setSearchTerm] = useState("");
    const { tarjetas } = useTarjetas();
    const tarjeta = tarjetas.find((t) => t.tar_id === tarjetaId);
    const brandStyle = buildCommerceBrandStyle(tarjeta?.suc_color);
    const commerceName = tarjeta?.suc_nom?.trim() || "Credencial";
    const logoSrc = tarjeta?.suc_url_foto;

    const {
        historial,
        loading,
        error,
        totalTransacciones,
        ultimaTransaccion,
        totalCanjes,
        totalComprasAnuladas,
        totalPuntos,
        refresh,
    } = useHistorialTarjeta({
        tarjetaId,
        enabled: !!tarjetaId,
    });

    const saldoActual =
        ultimaTransaccion?.his_tar_saldo_nuevo ??
        tarjeta?.tar_puntos_disponibles ??
        0;

    const puntosUsados = useMemo(
        () =>
            historial
                .filter(
                    (item) =>
                        getTipoTransaccion(
                            item.his_tar_saldo_anterior,
                            item.his_tar_saldo_nuevo
                        ) === "resta"
                )
                .reduce(
                    (total, item) => total + Math.abs(item.his_tar_puntos_trans),
                    0
                ),
        [historial]
    );

    const historialFiltrado = historial.filter((transaccion) =>
        transaccion.tra_tip_nom.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div style={brandStyle}>
            <div className="mb-6 hidden md:block">
                <GradientCard>
                    <div className="flex items-center justify-between">
                        <div className="flex flex-col items-start gap-4">
                            <BackButton />
                            <div className="flex items-center gap-3">
                                <CommerceLogo
                                    src={logoSrc}
                                    name={commerceName}
                                    size={48}
                                    shape="circle"
                                />
                                <div>
                                    <p className="text-sm text-[var(--lp-color-text-secondary)]">
                                        {commerceName}
                                    </p>
                                    <h1 className="text-xl font-semibold text-[var(--lp-color-text)] md:text-2xl">
                                        {formatPuntosEnteros(saldoActual)} pts
                                    </h1>
                                    <p className="mt-1 text-sm text-[var(--lp-color-text-secondary)]">
                                        Saldo · {totalTransacciones} movimientos
                                    </p>
                                </div>
                            </div>
                        </div>
                        <CreditCard
                            size={24}
                            className="text-[var(--commerce-brand,var(--lp-color-action-primary))]"
                        />
                    </div>
                </GradientCard>
            </div>

            <div className="md:hidden">
                <HeroLayout background="var(--commerce-gradient)">
                    <div className="flex w-full items-center justify-between gap-2">
                        <BackButton />
                        <div className="flex items-center gap-1.5">
                            <span
                                data-hero-collapse
                                className="rounded-full bg-black/20 px-3 py-1.5 text-xs font-semibold text-white"
                            >
                                {formatPuntosEnteros(saldoActual)} pts
                            </span>
                            <span className="rounded-full bg-black/20 px-3 py-1.5 text-xs font-semibold text-white">
                                {totalTransacciones} mov.
                            </span>
                        </div>
                    </div>

                    <div className="flex w-full items-center gap-3">
                        <CommerceLogo
                            src={logoSrc}
                            name={commerceName}
                            size={44}
                            shape="circle"
                            className="border-white/40"
                        />
                        <div className="min-w-0 flex-1">
                            <h1 className="truncate text-lg font-semibold text-white">
                                {commerceName}
                            </h1>
                            <div data-hero-expand className="space-y-0.5">
                                <p className="truncate text-xs text-white/75">
                                    Credencial
                                </p>
                                <p className="text-sm text-white/80">
                                    Saldo{" "}
                                    <span className="font-bold text-white">
                                        {formatPuntosEnteros(saldoActual)} pts
                                    </span>
                                </p>
                            </div>
                        </div>
                    </div>

                    <div
                        data-hero-expand
                        className="grid w-full grid-cols-2 gap-2 pt-1"
                    >
                        <div className="rounded-xl bg-white/15 px-3 py-2 text-center">
                            <p className="text-xs text-white/70">Sumados</p>
                            <p className="text-sm font-bold text-white">
                                +{formatPuntosEnteros(totalPuntos)}
                            </p>
                        </div>
                        <div className="rounded-xl bg-white/15 px-3 py-2 text-center">
                            <p className="text-xs text-white/70">Usados</p>
                            <p className="text-sm font-bold text-white">
                                -{formatPuntosEnteros(puntosUsados)}
                            </p>
                        </div>
                    </div>
                </HeroLayout>
            </div>

            <MobileLayout>
                <Section>
                    <div className="mb-4">
                        <Input
                            type="text"
                            placeholder="Buscar por tipo de transacción..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            icon={<Search size={20} />}
                        />
                    </div>

                    <div className="hidden md:block">
                        <HistorialTarjetaStats
                            totalTransacciones={totalTransacciones}
                            totalPuntos={totalPuntos}
                            totalCanjes={totalCanjes}
                            totalComprasAnuladas={totalComprasAnuladas}
                            saldoActual={saldoActual}
                        />
                    </div>

                    <HistorialTarjetaTransactionList
                        historial={historialFiltrado}
                        searchTerm={searchTerm}
                        loading={loading}
                        error={error}
                        onRetry={() => void refresh()}
                    />
                </Section>
            </MobileLayout>
        </div>
    );
}
