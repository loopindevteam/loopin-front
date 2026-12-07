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
        refreshCliente,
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
            <HistorialCanjesHeader totalCount={canjesCliente.length} />

            <MobileLayout>
                <Section>
                    <div className="mb-6">
                        <div className="relative">
                            <Input
                                type="text"
                                placeholder="Buscar por producto o ticket..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                icon={<Search size={20} />}
                            />
                        </div>
                    </div>

                    <div className="mb-6 hidden grid-cols-1 gap-4 sm:grid-cols-3 md:grid">
                        <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] p-4 text-center">
                            <p className="text-2xl font-bold text-[var(--lp-color-text)]">
                                {canjesCliente.length}
                            </p>
                            <p className="text-sm text-[var(--lp-color-text-secondary)]">
                                Total de canjes
                            </p>
                        </div>
                        <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] p-4 text-center">
                            <p className="text-2xl font-bold text-[var(--lp-color-text)]">
                                {canjesFiltrados.length}
                            </p>
                            <p className="text-sm text-[var(--lp-color-text-secondary)]">
                                Resultados
                            </p>
                        </div>
                        <div className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] p-4 text-center">
                            <p className="text-2xl font-bold text-[var(--lp-color-text)]">
                                {canjesCliente.length > 0
                                    ? new Date(canjesCliente[0]?.can_fecha_canje).getFullYear()
                                    : "2025"}
                            </p>
                            <p className="text-sm text-[var(--lp-color-text-secondary)]">
                                Último año
                            </p>
                        </div>
                    </div>

                    <HistorialCanjesList
                        canjes={canjesFiltrados}
                        searchTerm={searchTerm}
                        loading={loadingCliente}
                        error={errorCliente}
                        onRetry={() => void refreshCliente()}
                    />
                </Section>
            </MobileLayout>
        </>
    );
}
