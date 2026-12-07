"use client";
import { useTodosCodigosPromocionales } from "@/hooks/useTodosCodigosPromocionales";
import type { CodigoPromocional } from "@/types/codigos";
import ProductPromocionalSkeleton from "@/components/skeletons/ProductPromocionalSkeleton";
import MobileLayout from "@/components/layouts/MobileLayout";
import Section from "@/components/Section";
import { Tag } from "lucide-react";
import { promoSliderTrackClass, promoSlideClass } from "@/components/promoSliderClasses";
import PromocionesPageHeader from "@/app/(user)/promociones/PromocionesPageHeader";
import PromocionesListSection from "@/app/(user)/promociones/PromocionesListSection";
import QueryErrorState from '@/components/ui/QueryErrorState';

interface PromocionesClientProps {
    initialCodigos: CodigoPromocional[];
}

const PromocionesClient = ({ initialCodigos }: PromocionesClientProps) => {
    const { codigosPromocionales, error, loading, refetch } = useTodosCodigosPromocionales(
        true,
        initialCodigos
    );

    if (loading) {
        return (
            <>
                <PromocionesPageHeader />
                <MobileLayout>
                    <Section title="Promociones disponibles">
                        <div className="w-full min-w-0">
                            <div className={promoSliderTrackClass}>
                                {[0, 1, 2].map((i) => (
                                    <div key={i} className={promoSlideClass}>
                                        <ProductPromocionalSkeleton />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </Section>
                </MobileLayout>
            </>
        );
    }

    if (error) {
        return (
            <>
                <PromocionesPageHeader />
                <MobileLayout>
                    <Section>
                        <div className="flex items-start justify-start w-full">
                            <QueryErrorState
                                title="No pudimos cargar las promociones"
                                error={error}
                                onRetry={() => void refetch()}
                                className="w-full"
                            />
                        </div>
                    </Section>
                </MobileLayout>
            </>
        );
    }

    if (codigosPromocionales.length === 0) {
        return (
            <>
                <PromocionesPageHeader />
                <MobileLayout>
                    <Section>
                        <div className="flex flex-col items-center justify-center py-8 text-center">
                            <div className="rounded-full bg-gray-50 p-4">
                                <Tag className="h-10 w-10 text-gray-400" />
                            </div>
                            <h3 className="mb-1.5 text-base font-semibold text-gray-700">
                                No hay promociones disponibles
                            </h3>
                            <p className="max-w-md text-xs text-gray-500 sm:text-sm">
                                Por el momento no tenemos promociones activas. ¡Vuelve pronto para descubrir nuevas ofertas!
                            </p>
                        </div>
                    </Section>
                </MobileLayout>
            </>
        );
    }

    return (
        <>
            <PromocionesPageHeader promoCount={codigosPromocionales.length} />
            <MobileLayout>
                <PromocionesListSection codigosPromocionales={codigosPromocionales} />
            </MobileLayout>
        </>
    );
}

export default PromocionesClient;
