"use client";
import { useTodosCodigosPromocionales } from "@/hooks/useTodosCodigosPromocionales";
import Product from "@/components/Product";
import ProductPromocionalSkeleton from "@/components/skeletons/ProductPromocionalSkeleton";
import HeroLayout from "@/components/layouts/HeroLayout";
import MobileLayout from "@/components/layouts/MobileLayout";
import GradientCard from "@/components/GradientCard";
import Section from "@/components/Section";
import BackButton from "@/components/ui/buttons/BackButton";
import { Gift, Tag, TrendingUp } from "lucide-react";
import Link from "next/link";
import { promoSliderTrackClass, promoSlideClass } from "@/components/promoSliderClasses";

const PromocionesPage = () => {
    const { codigosPromocionales, error, loading } = useTodosCodigosPromocionales();

    if (loading) {
        return (
            <>
                {/* VERSIÓN MÓVIL */}
                <div className="md:hidden">
                    <HeroLayout>
                        <div className="flex items-center justify-between w-full">
                            <BackButton />
                        </div>
                        <div className="flex items-center flex-col justify-center">
                            <Gift className="mb-1.5 text-white" size={32} />
                            <h3 className="text-2xl font-bold text-white">Promociones</h3>
                            <p className="mt-1.5 text-center text-sm text-white/80">
                                Descubre todas nuestras ofertas especiales
                            </p>
                        </div>
                    </HeroLayout>
                </div>

                {/* VERSIÓN ESCRITORIO */}
                <div className="hidden md:block">
                    <div className="space-y-4">
                        <GradientCard>
                            <div className="flex items-start flex-col gap-4">
                                <BackButton />
                                <div className="flex items-center gap-3">
                                    <h1 className="text-xl font-bold text-[var(--violet)]">
                                        Promociones
                                    </h1>
                                </div>
                            </div>
                        </GradientCard>

                        <GradientCard delay={0.1}>
                            <div className="flex items-center gap-6">
                                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/60 bg-white/70">
                                    <Gift size={22} className="text-[var(--violet)]" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h2 className="mb-0.5 text-lg font-medium text-[var(--violet)]">
                                        Ofertas especiales
                                    </h2>
                                    <p className="text-xs text-gray-600 sm:text-sm">
                                        Descubre todas nuestras promociones disponibles
                                    </p>
                                </div>
                            </div>
                        </GradientCard>
                    </div>
                </div>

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
                {/* VERSIÓN MÓVIL */}
                <div className="md:hidden">
                    <HeroLayout>
                        <div className="flex items-center justify-between w-full">
                            <BackButton />
                        </div>
                        <div className="flex items-center flex-col justify-center">
                            <Gift className="mb-1.5 text-white" size={32} />
                            <h3 className="text-2xl font-bold text-white">Promociones</h3>
                            <p className="mt-1.5 text-center text-sm text-white/80">
                                Descubre todas nuestras ofertas especiales
                            </p>
                        </div>
                    </HeroLayout>
                </div>

                {/* VERSIÓN ESCRITORIO */}
                <div className="hidden md:block">
                    <div className="space-y-4">
                        <GradientCard>
                            <div className="flex items-start flex-col gap-4">
                                <BackButton />
                                <div className="flex items-center gap-3">
                                    <h1 className="text-xl font-bold text-[var(--violet)]">
                                        Promociones
                                    </h1>
                                </div>
                            </div>
                        </GradientCard>

                        <GradientCard delay={0.1}>
                            <div className="flex items-center gap-6">
                                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/60 bg-white/70">
                                    <Gift size={22} className="text-[var(--violet)]" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h2 className="mb-0.5 text-lg font-medium text-[var(--violet)]">
                                        Ofertas especiales
                                    </h2>
                                    <p className="text-xs text-gray-600 sm:text-sm">
                                        Descubre todas nuestras promociones disponibles
                                    </p>
                                </div>
                            </div>
                        </GradientCard>
                    </div>
                </div>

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
                {/* VERSIÓN MÓVIL */}
                <div className="md:hidden">
                    <HeroLayout>
                        <div className="flex items-center justify-between w-full">
                            <BackButton />
                        </div>
                        <div className="flex items-center flex-col justify-center">
                            <Gift className="mb-1.5 text-white" size={32} />
                            <h3 className="text-2xl font-bold text-white">Promociones</h3>
                            <p className="mt-1.5 text-center text-sm text-white/80">
                                Descubre todas nuestras ofertas especiales
                            </p>
                        </div>
                    </HeroLayout>
                </div>

                {/* VERSIÓN ESCRITORIO */}
                <div className="hidden md:block">
                    <div className="space-y-4">
                        <GradientCard>
                            <div className="flex items-start flex-col gap-4">
                                <BackButton />
                                <div className="flex items-center gap-3">
                                    <h1 className="text-xl font-bold text-[var(--violet)]">
                                        Promociones
                                    </h1>
                                </div>
                            </div>
                        </GradientCard>

                        <GradientCard delay={0.1}>
                            <div className="flex items-center gap-6">
                                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/60 bg-white/70">
                                    <Gift size={22} className="text-[var(--violet)]" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h2 className="mb-0.5 text-lg font-medium text-[var(--violet)]">
                                        Ofertas especiales
                                    </h2>
                                    <p className="text-xs text-gray-600 sm:text-sm">
                                        Descubre todas nuestras promociones disponibles
                                    </p>
                                </div>
                            </div>
                        </GradientCard>
                    </div>
                </div>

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
            {/* VERSIÓN MÓVIL */}
            <div className="md:hidden">
                <HeroLayout>
                    <div className="flex items-center justify-between w-full">
                        <BackButton />
                    </div>
                    <div className="flex flex-col items-center justify-center">
                        <Gift className="mb-1.5 text-white" size={32} />
                        <h3 className="text-2xl font-bold text-white">Promociones</h3>
                        <p className="mt-1.5 text-center text-sm text-white/80">
                            Descubre todas nuestras ofertas especiales
                        </p>
                    </div>
                </HeroLayout>
            </div>

            {/* VERSIÓN ESCRITORIO */}
            <div className="hidden md:block">
                <div className="space-y-4">
                    {/* Header de navegación */}
                    <GradientCard>
                        <div className="flex flex-col items-start gap-3">
                            <BackButton />
                            <div className="flex items-center gap-2">
                                <h1 className="text-xl font-bold text-[var(--violet)]">
                                    Promociones
                                </h1>
                            </div>
                        </div>
                    </GradientCard>

                    {/* Información de promociones */}
                    <GradientCard delay={0.1}>
                        <div className="flex flex-wrap items-center gap-4 md:gap-5">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/60 bg-white/70">
                                <Gift size={22} className="text-[var(--violet)]" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <h2 className="mb-0.5 text-lg font-medium text-[var(--violet)]">
                                    Ofertas especiales
                                </h2>
                                <p className="text-xs text-gray-600 sm:text-sm">
                                    Descubre todas nuestras promociones disponibles
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="rounded-lg border border-white/60 bg-white/70 px-3 py-1.5 text-center">
                                    <div className="flex items-center gap-1.5">
                                        <TrendingUp size={14} className="text-green-500" />
                                        <span className="text-base font-bold text-[var(--violet)]">
                                            {codigosPromocionales.length}
                                        </span>
                                    </div>
                                    <p className="text-[10px] text-gray-600 sm:text-xs">
                                        {codigosPromocionales.length === 1 ? "Promoción" : "Promociones"} {codigosPromocionales.length === 1 ? "disponible" : "disponibles"}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </GradientCard>
                </div>
            </div>

            {/* Contenido con padding solo en móvil */}
            <MobileLayout>
                <Section title="Promociones disponibles">
                    <div className="w-full min-w-0">
                        <div className={promoSliderTrackClass}>
                            {codigosPromocionales.map((codigoPromocional, index) => (
                                <div
                                    key={`${codigoPromocional.cod_prom_publico}-${index}`}
                                    className={promoSlideClass}
                                >
                                    <Product variant="promocional" codigoPromocional={codigoPromocional} />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Footer info */}
                    <div className="mt-8 text-center">
                        <p className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-gray-500 sm:text-sm">
                            ¿No encuentras lo que buscas?
                            <Link href="/sucursales" className="text-xs text-gray-500 underline transition-colors hover:text-[var(--violet)] sm:text-sm">
                                Visita nuestras sucursales
                            </Link>
                        </p>
                    </div>
                </Section>
            </MobileLayout>
        </>
    );
}

export default PromocionesPage;