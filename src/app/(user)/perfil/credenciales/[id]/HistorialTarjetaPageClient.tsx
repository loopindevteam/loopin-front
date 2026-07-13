"use client";
import { useState } from "react";
import BackButton from "@/components/ui/buttons/BackButton";
import GradientCard from "@/components/GradientCard";
import MobileLayout from "@/components/layouts/MobileLayout";
import Section from "@/components/Section";
import { useHistorialTarjeta } from "@/hooks/useHistorialTarjeta";
import { CreditCard, Search } from "lucide-react";
import Input from "@/components/ui/inputs/Input";
import HeroLayout from "@/components/layouts/HeroLayout";
import HistorialTarjetaStats from "@/app/(user)/perfil/credenciales/[id]/HistorialTarjetaStats";
import HistorialTarjetaTransactionList from "@/app/(user)/perfil/credenciales/[id]/HistorialTarjetaTransactionList";

interface HistorialTarjetaPageClientProps {
    tarjetaId: number;
}

export default function HistorialTarjetaPageClient({
    tarjetaId,
}: HistorialTarjetaPageClientProps) {
    const [searchTerm, setSearchTerm] = useState("");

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

    const historialFiltrado = historial.filter((transaccion) =>
        transaccion.tra_tip_nom.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <>
            <div className="hidden md:block mb-6">
                <GradientCard>
                    <div className="flex items-center justify-between">
                        <div className="flex items-start gap-4 flex-col">
                            <BackButton />
                            <div>
                                <h1 className="text-[var(--violet)] text-2xl font-bold">
                                    Historial de Tarjeta
                                </h1>
                                <p className="text-gray-600 text-sm mt-1">
                                    Revisa todos los movimientos de tu tarjeta
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <CreditCard size={24} className="text-[var(--violet)]" />
                        </div>
                    </div>
                </GradientCard>
            </div>

            <div className="md:hidden">
                <HeroLayout>
                    <div className="flex items-center justify-between w-full">
                        <BackButton />
                        <span className="flex items-center justify-center gap-2" />
                    </div>
                    <div className="flex items-center flex-col gap-4 w-full">
                        <div className="flex flex-col items-center justify-center">
                            <CreditCard size={30} className="mb-2" />
                            <h3 className="text-3xl font-bold text-white">
                                Historial de Tarjeta
                            </h3>
                            <p className="text-sm text-white/80">
                                Movimientos de tu tarjeta
                            </p>
                        </div>
                    </div>
                </HeroLayout>
            </div>

            <MobileLayout>
                <Section>
                    <div className="mb-6">
                        <div className="relative">
                            <Input
                                type="text"
                                placeholder="Buscar por tipo de transacción..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full py-3 border border-[var(--violet-200)] rounded-lg focus:ring-2 focus:ring-[var(--violet)] focus:border-transparent outline-none"
                                icon={<Search size={20} className="text-[var(--violet)]" />}
                            />
                        </div>
                    </div>

                    <HistorialTarjetaStats
                        totalTransacciones={totalTransacciones}
                        totalPuntos={totalPuntos}
                        totalCanjes={totalCanjes}
                        totalComprasAnuladas={totalComprasAnuladas}
                        saldoActual={ultimaTransaccion?.his_tar_saldo_nuevo || 0}
                    />

                    <HistorialTarjetaTransactionList
                        historial={historialFiltrado}
                        searchTerm={searchTerm}
                        loading={loading}
                        error={error}
                    />
                </Section>
            </MobileLayout>
        </>
    );
}
