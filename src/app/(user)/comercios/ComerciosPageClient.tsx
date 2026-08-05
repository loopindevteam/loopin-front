"use client";
import CardRest from "@/components/CardRest";
import HeroRest from "@/components/HeroRest";
import DesktopLayout from "@/components/layouts/LayoutContent";
import MobileLayout from "@/components/layouts/MobileLayout";
import ModalConfirmation from "@/components/modals/ModalConfirmation";
import ModalConfirmationBody from "@/components/modals/templates/BodyEliminarRestaurante";
import Section from "@/components/Section";
import { useSucursalesCliente } from "@/hooks/useSucursales";
import { useUserSearchParams } from "@/lib/client/UserSearchParamsContext";
import { Sucursal } from "@/types/sucursal";
import Link from "next/link";
import { Store } from "lucide-react";
import { useMemo } from "react";

function filterAndSortSucursales(
    sucursales: Sucursal[],
    searchTerm: string,
    nameOrder: 'none' | 'asc' | 'desc',
    categoria: number | null
): Sucursal[] {
    let resultado = [...sucursales];

    if (searchTerm.trim()) {
        resultado = resultado.filter((restaurant) =>
            restaurant.suc_nom.toLowerCase().includes(searchTerm.toLowerCase().trim())
        );
    }

    if (categoria !== null) {
        resultado = resultado.filter((restaurant) => restaurant.rub_id === categoria);
    }

    if (nameOrder !== 'none') {
        resultado.sort((a, b) => {
            const nameA = a.suc_nom.toLowerCase();
            const nameB = b.suc_nom.toLowerCase();
            if (nameOrder === 'asc') return nameA.localeCompare(nameB);
            return nameB.localeCompare(nameA);
        });
    }

    return resultado;
}

export default function ComerciosPageClient() {
    const { sucursales, loading, error } = useSucursalesCliente();
    const { searchTerm, nameOrder, categoria } = useUserSearchParams();

    const filteredRestaurantes = useMemo(
        () => filterAndSortSucursales(sucursales, searchTerm, nameOrder, categoria),
        [sucursales, searchTerm, nameOrder, categoria]
    );

    if (loading) {
        return (
            <DesktopLayout>
                <div className="flex items-center justify-center min-h-[50vh]">
                    <p className="text-gray-500 text-lg">Cargando...</p>
                </div>
            </DesktopLayout>
        );
    }

    if (error) {
        return (
            <DesktopLayout>
                <div className="flex items-center justify-center min-h-[50vh]">
                    <p className="text-red-500 text-lg">Error: {error}</p>
                </div>
            </DesktopLayout>
        );
    }

    return (
        <>
            <HeroRest title="Mis comercios" hasItems={sucursales.length > 0} />
            <MobileLayout>
                <Section>
                    {filteredRestaurantes.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-2 gap-3 w-full">
                            {filteredRestaurantes.map((restaurant) => (
                                <Link
                                    key={restaurant.suc_id + restaurant.neg_id}
                                    href={`/comercios/${encodeURIComponent(restaurant.suc_nom.replace(/\s+/g, '-').toLowerCase())}`}
                                >
                                    <CardRest restaurant={restaurant} selected />
                                </Link>
                            ))}
                        </div>
                    ) : sucursales.length === 0 ? (
                        <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                            <div className="rounded-full bg-gray-50 p-4">
                                <Store size={32} className="text-gray-300" aria-hidden />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-700">
                                ¡Ups! No tenés comercios adheridos todavía
                            </h3>
                            <p className="max-w-md text-sm text-gray-500">
                                Descubrí los comercios disponibles y sumate para empezar a acumular puntos y canjear productos.
                            </p>
                            <Link
                                href="/explorar"
                                className="mt-2 inline-flex items-center gap-2 rounded-lg bg-[var(--violet)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--violet-200)]"
                            >
                                Explorar comercios
                            </Link>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-12 text-center">
                            <p className="text-gray-500 text-sm max-w-md">
                                {searchTerm
                                    ? `No se encontraron comercios que coincidan con "${searchTerm}"`
                                    : 'No se encontraron comercios para el filtro seleccionado'}
                            </p>
                        </div>
                    )}
                </Section>
            </MobileLayout>

            <ModalConfirmation>
                {(handleClose) => <ModalConfirmationBody handleClose={handleClose} />}
            </ModalConfirmation>
        </>
    );
}
