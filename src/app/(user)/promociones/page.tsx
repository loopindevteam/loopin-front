"use client";
import { useTodosCodigosPromocionales } from "@/hooks/useTodosCodigosPromocionales";
import MainOff from "@/components/MainOff";
import MainOffSkeleton from "@/components/skeletons/MainOffSkeleton";
import HeroLayout from "@/components/layouts/HeroLayout";
import MobileLayout from "@/components/layouts/MobileLayout";
import GradientCard from "@/components/GradientCard";
import Section from "@/components/Section";
import BackButton from "@/components/ui/buttons/BackButton";
import { Gift, Tag, TrendingUp } from "lucide-react";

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
                            <Gift className="text-white mb-2" size={40} />
                            <h3 className="text-3xl font-bold text-white">Promociones</h3>
                            <p className="text-white/80 text-center mt-2">
                                Descubre todas nuestras ofertas especiales
                            </p>
                        </div>
                    </HeroLayout>
                </div>

                {/* VERSIÓN ESCRITORIO */}
                <div className="hidden md:block">
                    <div className="space-y-6">
                        <GradientCard>
                            <div className="flex items-start flex-col gap-4">
                                <BackButton />
                                <div className="flex items-center gap-3">
                                    <h1 className="text-[var(--violet)] text-2xl font-bold">
                                        Promociones
                                    </h1>
                                </div>
                            </div>
                        </GradientCard>

                        <GradientCard delay={0.1}>
                            <div className="flex items-center gap-6">
                                <div className="h-16 w-16 rounded-full bg-white/70 flex items-center justify-center border border-white/60">
                                    <Gift size={28} className="text-[var(--violet)]" />
                                </div>
                                <div className="flex-1">
                                    <h2 className="text-[var(--violet)] text-xl font-medium mb-1">
                                        Ofertas Especiales
                                    </h2>
                                    <p className="text-gray-600 text-sm">
                                        Descubre todas nuestras promociones disponibles
                                    </p>
                                </div>
                            </div>
                        </GradientCard>
                    </div>
                </div>

                <MobileLayout>
                    <Section>
                        <MainOffSkeleton />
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
                            <Gift className="text-white mb-2" size={40} />
                            <h3 className="text-3xl font-bold text-white">Promociones</h3>
                            <p className="text-white/80 text-center mt-2">
                                Descubre todas nuestras ofertas especiales
                            </p>
                        </div>
                    </HeroLayout>
                </div>

                {/* VERSIÓN ESCRITORIO */}
                <div className="hidden md:block">
                    <div className="space-y-6">
                        <GradientCard>
                            <div className="flex items-start flex-col gap-4">
                                <BackButton />
                                <div className="flex items-center gap-3">
                                    <h1 className="text-[var(--violet)] text-2xl font-bold">
                                        Promociones
                                    </h1>
                                </div>
                            </div>
                        </GradientCard>

                        <GradientCard delay={0.1}>
                            <div className="flex items-center gap-6">
                                <div className="h-16 w-16 rounded-full bg-white/70 flex items-center justify-center border border-white/60">
                                    <Gift size={28} className="text-[var(--violet)]" />
                                </div>
                                <div className="flex-1">
                                    <h2 className="text-[var(--violet)] text-xl font-medium mb-1">
                                        Ofertas Especiales
                                    </h2>
                                    <p className="text-gray-600 text-sm">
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
                            <Gift className="text-white mb-2" size={40} />
                            <h3 className="text-3xl font-bold text-white">Promociones</h3>
                            <p className="text-white/80 text-center mt-2">
                                Descubre todas nuestras ofertas especiales
                            </p>
                        </div>
                    </HeroLayout>
                </div>

                {/* VERSIÓN ESCRITORIO */}
                <div className="hidden md:block">
                    <div className="space-y-6">
                        <GradientCard>
                            <div className="flex items-start flex-col gap-4">
                                <BackButton />
                                <div className="flex items-center gap-3">
                                    <h1 className="text-[var(--violet)] text-2xl font-bold">
                                        Promociones
                                    </h1>
                                </div>
                            </div>
                        </GradientCard>

                        <GradientCard delay={0.1}>
                            <div className="flex items-center gap-6">
                                <div className="h-16 w-16 rounded-full bg-white/70 flex items-center justify-center border border-white/60">
                                    <Gift size={28} className="text-[var(--violet)]" />
                                </div>
                                <div className="flex-1">
                                    <h2 className="text-[var(--violet)] text-xl font-medium mb-1">
                                        Ofertas Especiales
                                    </h2>
                                    <p className="text-gray-600 text-sm">
                                        Descubre todas nuestras promociones disponibles
                                    </p>
                                </div>
                            </div>
                        </GradientCard>
                    </div>
                </div>

                <MobileLayout>
                    <Section>
                        <div className="flex flex-col items-center justify-center py-12 text-center">
                            <div className="bg-gray-50 rounded-full p-6">
                                <Tag className="w-12 h-12 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-700 mb-2">
                                No hay promociones disponibles
                            </h3>
                            <p className="text-gray-500 text-sm max-w-md">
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
                    <div className="flex items-center flex-col justify-center">
                        <Gift className="text-white mb-2" size={40} />
                        <h3 className="text-3xl font-bold text-white">Promociones</h3>
                        <p className="text-white/80 text-center mt-2">
                            Descubre todas nuestras ofertas especiales
                        </p>
                    </div>
                </HeroLayout>
            </div>

            {/* VERSIÓN ESCRITORIO */}
            <div className="hidden md:block">
                <div className="space-y-6">
                    {/* Header de navegación */}
                    <GradientCard>
                        <div className="flex items-start flex-col gap-4">
                            <BackButton />
                            <div className="flex items-center gap-3">
                                <h1 className="text-[var(--violet)] text-2xl font-bold">
                                    Promociones
                                </h1>
                            </div>
                        </div>
                    </GradientCard>

                    {/* Información de promociones */}
                    <GradientCard delay={0.1}>
                        <div className="flex items-center gap-6">
                            <div className="h-16 w-16 rounded-full bg-white/70 flex items-center justify-center border border-white/60">
                                <Gift size={28} className="text-[var(--violet)]" />
                            </div>
                            <div className="flex-1">
                                <h2 className="text-[var(--violet)] text-xl font-medium mb-1">
                                    Ofertas Especiales
                                </h2>
                                <p className="text-gray-600 text-sm">
                                    Descubre todas nuestras promociones disponibles
                                </p>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="bg-white/70 rounded-lg px-4 py-2 border border-white/60 text-center">
                                    <div className="flex items-center gap-2">
                                        <TrendingUp size={16} className="text-green-500" />
                                        <span className="text-[var(--violet)] text-lg font-bold">
                                            {codigosPromocionales.length}
                                        </span>
                                    </div>
                                    <p className="text-gray-600 text-xs">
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
                <Section title="Promociones Disponibles">
                    {/* Grid de promociones - Desktop: 3 columnas, Mobile: 1 columna */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {codigosPromocionales.map((codigoPromocional, index) => (
                            <div key={`${codigoPromocional.cod_prom_publico}-${index}`} className="w-full">
                                <MainOff codigoPromocional={codigoPromocional} />
                            </div>
                        ))}
                    </div>

                    {/* Footer info */}
                    <div className="mt-12 text-center">
                        <p className="text-sm text-gray-500">
                            ¿No encuentras lo que buscas? Visita nuestras sucursales para más ofertas exclusivas.
                        </p>
                    </div>
                </Section>
            </MobileLayout>
        </>
    );
}

export default PromocionesPage;