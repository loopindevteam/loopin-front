"use client";

import HeroLayout from "@/components/layouts/HeroLayout";
import GradientCard from "@/components/GradientCard";
import BackButton from "@/components/ui/buttons/BackButton";
import { Gift, TrendingUp } from "lucide-react";

interface PromocionesPageHeaderProps {
    promoCount?: number;
}

export default function PromocionesPageHeader({ promoCount }: PromocionesPageHeaderProps) {
    return (
        <>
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

            <div className="hidden md:block">
                <div className="space-y-4">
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
                            {promoCount != null && (
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg border border-white/60 bg-white/70 px-3 py-1.5 text-center">
                                        <div className="flex items-center gap-1.5">
                                            <TrendingUp size={14} className="text-green-500" />
                                            <span className="text-base font-bold text-[var(--violet)]">
                                                {promoCount}
                                            </span>
                                        </div>
                                        <p className="text-[10px] text-gray-600 sm:text-xs">
                                            {promoCount === 1 ? "Promoción" : "Promociones"} {promoCount === 1 ? "disponible" : "disponibles"}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </GradientCard>
                </div>
            </div>
        </>
    );
}
