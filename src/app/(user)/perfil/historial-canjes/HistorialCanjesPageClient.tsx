"use client";

import { useUserSearchParams } from "@/lib/client/UserSearchParamsContext";
import MobileLayout from "@/components/layouts/MobileLayout";
import Section from "@/components/Section";
import { useCanjes } from "@/hooks/useCanjes";
import { Search } from "lucide-react";
import Input from "@/components/ui/inputs/Input";
import HistorialCanjesHeader from "@/app/(user)/perfil/historial-canjes/HistorialCanjesHeader";
import HistorialCanjesList from "@/app/(user)/perfil/historial-canjes/HistorialCanjesList";

export default function HistorialCanjesPageClient() {
    const { searchTerm, setSearchTerm } = useUserSearchParams();

    const {
        canjesCliente,
        loadingCliente,
        errorCliente,
    } = useCanjes({
        tipoVista: "cliente",
        enabled: true,
    });

    const canjesFiltrados = canjesCliente.filter((canje) =>
        canje.pro_nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        canje.can_nro_ticket?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <>
            <HistorialCanjesHeader />

            <MobileLayout>
                <Section>
                    <div className="mb-6">
                        <div className="relative">
                            <Input
                                type="text"
                                placeholder="Buscar por producto o ticket..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full py-3 border border-[var(--violet-200)] rounded-lg focus:ring-2 focus:ring-[var(--violet)] focus:border-transparent outline-none"
                                icon={<Search size={20} className="text-[var(--violet)]" />}
                            />
                        </div>
                    </div>

                    <div className="hidden md:grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                        <div className="border text-[var(--violet-200)] rounded-lg p-4 text-center">
                            <p className="text-2xl font-bold text-[var(--violet-200)]">
                                {canjesCliente.length}
                            </p>
                            <p className="text-[var(--violet-200)] text-sm">Total de canjes</p>
                        </div>
                        <div className="border text-[var(--violet-200)] rounded-lg p-4 text-center">
                            <p className="text-2xl font-bold text-[var(--violet-200)]">
                                {canjesFiltrados.length}
                            </p>
                            <p className="text-[var(--violet-200)] text-sm">Resultados</p>
                        </div>
                        <div className="border text-[var(--violet-200)] rounded-lg p-4 text-center">
                            <p className="text-2xl font-bold text-[var(--violet-200)]">
                                {canjesCliente.length > 0
                                    ? new Date(canjesCliente[0]?.can_fecha_canje).getFullYear()
                                    : "2025"}
                            </p>
                            <p className="text-[var(--violet-200)] text-sm">Último año</p>
                        </div>
                    </div>

                    <HistorialCanjesList
                        canjes={canjesFiltrados}
                        searchTerm={searchTerm}
                        loading={loadingCliente}
                        error={errorCliente}
                    />
                </Section>
            </MobileLayout>
        </>
    );
}
