"use client";

import { useMemo } from "react";
import CardCuponContainer from "@/components/CardCuponContainer";
import Hero from "@/components/Hero";
import MobileLayout from "@/components/layouts/MobileLayout";
import Section from "@/components/Section";
import TengoCodigoPuntosSection from "@/components/features/coupons/TengoCodigoPuntosSection";
import HomeFeedSections from "@/components/features/home/HomeFeedSections";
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

                <TengoCodigoPuntosSection />

                <HomeFeedSections />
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
            homeFeed: initialData.homeFeed,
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
