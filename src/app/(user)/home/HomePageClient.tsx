"use client";

import { useMemo } from "react";
import CardCuponContainer from "@/components/CardCuponContainer";
import FilterCategory from "@/components/FilterCategory";
import Hero from "@/components/Hero";
import MobileLayout from "@/components/layouts/MobileLayout";
import OffMainContainer from "@/components/OffMainContainer";
import ProductsContainer from "@/components/ProductsContainer";
import Section from "@/components/Section";
import {
    InitialDataProvider,
    type InitialData,
} from "@/lib/client/InitialDataContext";
import type { HomePageData } from "@/lib/server/queries/home";

interface HomePageClientProps {
    initialData: HomePageData;
}

function HomePageContent() {
    return (
        <>
            <Hero />

            <MobileLayout>
                <Section title="Tus cupones">
                    <CardCuponContainer />
                </Section>

                <Section title="Ofertas para vos!">
                    <OffMainContainer />
                </Section>

                <Section title="Encontrá lo que estas buscando">
                    <FilterCategory />
                </Section>

                <Section>
                    <ProductsContainer />
                </Section>
            </MobileLayout>
        </>
    );
}

export default function HomePageClient({ initialData }: HomePageClientProps) {
    const clientInitialData: InitialData = useMemo(
        () => ({
            sucursales: initialData.sucursales,
            sucursalesCliente: initialData.sucursalesCliente,
            tarjetas: initialData.tarjetas,
            codigosActivos: initialData.codigosActivos,
            productosGeneral: initialData.productos,
            rubros: initialData.rubros,
        }),
        [initialData]
    );

    return (
        <InitialDataProvider value={clientInitialData}>
            <HomePageContent />
        </InitialDataProvider>
    );
}
