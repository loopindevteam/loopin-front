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
import { SafeImage } from "@/components/ui/SafeImage";
import { fixedSizePx } from "@/lib/next-image/imageSizes";
import { getCleanUrl } from "@/data/utils";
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
    const logoUrl = tarjeta?.suc_url_foto
        ? getCleanUrl(tarjeta.suc_url_foto)
        : "";
    const commerceName = tarjeta?.suc_nom?.trim() || "Credencial";

    const {
        historial,
        loading,
        error,
        totalTransacciones,
        ultimaTransaccion,
        totalCanjes,
        totalComprasAnuladas,
        totalPuntos,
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
                                <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white">
                                    {logoUrl ? (
                                        <SafeImage
                                            src={logoUrl}
                                            alt=""
                                            className="size-full object-contain p-1"
                                            width={48}
                                            height={48}
                                            sizes={fixedSizePx(48)}
                                            fallbackText={commerceName}
                                        />
                                    ) : (
                                        <span className="text-sm font-bold text-[var(--commerce-brand)]">
                                            ◆
                                        </span>
                                    )}
                                </div>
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
                        <span className="rounded-full bg-black/20 px-3 py-1.5 text-xs font-semibold text-white">
                            {totalTransacciones} mov.
                        </span>
                    </div>

                    <div className="flex w-full items-center gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white">
                            {logoUrl ? (
                                <SafeImage
                                    src={logoUrl}
                                    alt=""
                                    className="size-full object-contain p-1"
                                    width={44}
                                    height={44}
                                    sizes={fixedSizePx(44)}
                                    fallbackText={commerceName}
                                />
                            ) : (
                                <span className="text-sm font-bold text-[var(--commerce-brand)]">
                                    ◆
                                </span>
                            )}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-[11px] text-white/75">
                                Credencial
                            </p>
                            <h1 className="truncate text-lg font-semibold text-white">
                                {commerceName}
                            </h1>
                            <p className="text-sm text-white/80">
                                Saldo{" "}
                                <span className="font-bold text-white">
                                    {formatPuntosEnteros(saldoActual)} pts
                                </span>
                            </p>
                        </div>
                    </div>

                    <div
                        data-hero-expand
                        className="grid w-full grid-cols-2 gap-2 pt-1"
                    >
                        <div className="rounded-xl bg-white/15 px-3 py-2 text-center">
                            <p className="text-[10px] text-white/70">Sumados</p>
                            <p className="text-sm font-bold text-white">
                                +{formatPuntosEnteros(totalPuntos)}
                            </p>
                        </div>
                        <div className="rounded-xl bg-white/15 px-3 py-2 text-center">
                            <p className="text-[10px] text-white/70">Usados</p>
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
                    />
                </Section>
            </MobileLayout>
        </div>
    );
}
