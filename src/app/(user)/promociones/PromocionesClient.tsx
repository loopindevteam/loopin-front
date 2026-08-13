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

interface PromocionesClientProps {
    initialCodigos: CodigoPromocional[];
}

const PromocionesClient = ({ initialCodigos }: PromocionesClientProps) => {
    const { codigosPromocionales, error, loading } = useTodosCodigosPromocionales(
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
                            <div className="bg-red-50 border border-red-200 rounded-lg p-4 w-full">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0">
                                        <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                    <div className="ml-3">
                                        <h3 className="text-sm font-medium text-red-800">Error al cargar promociones</h3>
                                        <p className="text-sm text-red-700 mt-1">{error}</p>
                                    </div>
                                </div>
                            </div>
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
