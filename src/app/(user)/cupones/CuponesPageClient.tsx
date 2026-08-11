"use client";

import CardCuponContainer from "@/components/CardCuponContainer";
import OffMainContainer from "@/components/OffMainContainer";
import HeroLayout from "@/components/layouts/HeroLayout";
import MobileLayout from "@/components/layouts/MobileLayout";
import GradientCard from "@/components/GradientCard";
import Section from "@/components/Section";
import BackButton from "@/components/ui/buttons/BackButton";
import TengoCodigoPuntosSection from "@/components/features/coupons/TengoCodigoPuntosSection";
import { Ticket, Gift } from "lucide-react";
import CuponModal from "@/components/modals/CuponModal";

export default function CuponesPageClient() {
    return (
        <>
            <div className="md:hidden">
                <HeroLayout>
                    <div className="flex w-full items-center justify-between">
                        <BackButton />
                    </div>
                    <div className="flex flex-col items-center justify-center">
                        <Ticket className="mb-1 text-white" size={28} />
                        <h3 className="text-2xl font-bold text-white">Cupones</h3>
                    </div>
                </HeroLayout>
            </div>

            <div className="hidden md:block">
                <div className="space-y-6">
                    <GradientCard>
                        <div className="flex items-start flex-col gap-4">
                            <BackButton />
                            <div className="flex items-center gap-3">
                                <h1 className="text-xl font-semibold text-[var(--lp-color-text)] md:text-2xl">
                                    Cupones
                                </h1>
                            </div>
                        </div>
                    </GradientCard>

                    <GradientCard>
                        <div className="flex items-center gap-6">
                            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)]">
                                <Gift size={28} className="text-[var(--lp-color-action-primary)]" />
                            </div>
                            <div className="flex-1">
                                <h2 className="mb-1 text-xl font-semibold text-[var(--lp-color-text)]">
                                    Tus beneficios
                                </h2>
                                <p className="text-sm text-[var(--lp-color-text-secondary)]">
                                    Descubre y utiliza cupones exclusivos en tus comercios favoritos
                                </p>
                            </div>
                        </div>
                    </GradientCard>
                </div>
            </div>

            <MobileLayout>
                <TengoCodigoPuntosSection />

                <Section title="Ofertas disponibles">
                    <OffMainContainer />
                </Section>

                <Section title="Tus cupones">
                    <CardCuponContainer tipo="activos" />
                </Section>

                <Section title="Cupones canjeados">
                    <CardCuponContainer tipo="inactivos" />
                </Section>
            </MobileLayout>

            <CuponModal />
        </>
    );
}
