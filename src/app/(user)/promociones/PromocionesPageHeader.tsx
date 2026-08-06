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
                    <div className="flex w-full items-center justify-between">
                        <BackButton />
                    </div>
                    <div className="flex flex-col items-center justify-center">
                        <Gift className="mb-1 text-white" size={28} />
                        <h3 className="text-2xl font-bold text-white">Promociones</h3>
                    </div>
                    <p data-hero-expand className="text-center text-sm text-white/80">
                        Descubre todas nuestras ofertas especiales
                    </p>
                </HeroLayout>
            </div>

            <div className="hidden md:block">
                <GradientCard>
                    <div className="flex flex-col gap-4">
                        <BackButton />

                        <div className="flex flex-wrap items-center gap-4 md:gap-5">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)]">
                                <Gift size={22} className="text-[var(--lp-color-action-primary)]" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <h1 className="mb-0.5 text-xl font-semibold text-[var(--lp-color-text)] md:text-2xl">
                                    Ofertas especiales
                                </h1>
                                <p className="text-xs text-[var(--lp-color-text-secondary)] sm:text-sm">
                                    Descubre todas nuestras promociones disponibles
                                </p>
                            </div>
                            {promoCount != null && (
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] px-3 py-1.5 text-center">
                                        <div className="flex items-center gap-1.5">
                                            <TrendingUp size={14} className="text-green-500" />
                                            <span className="text-base font-bold text-[var(--lp-color-text)]">
                                                {promoCount}
                                            </span>
                                        </div>
                                        <p className="text-[10px] text-[var(--lp-color-text-secondary)] sm:text-xs">
                                            {promoCount === 1 ? "Promoción" : "Promociones"}{" "}
                                            {promoCount === 1 ? "disponible" : "disponibles"}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </GradientCard>
            </div>
        </>
    );
}
