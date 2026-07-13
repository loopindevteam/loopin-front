"use client";

import { useEffect, useRef } from "react";
import CardCuponContainer from "@/components/CardCuponContainer";
import HeroLayout from "@/components/layouts/HeroLayout";
import MobileLayout from "@/components/layouts/MobileLayout";
import GradientCard from "@/components/GradientCard";
import Section from "@/components/Section";
import BackButton from "@/components/ui/buttons/BackButton";
import { Ticket, Gift } from "lucide-react";
import CuponModal from "@/components/modals/CuponModal";
import { useUserSearchParams } from "@/lib/client/UserSearchParamsContext";

export default function CuponesPageClient() {
    const { tab, setTab } = useUserSearchParams();
    const activosRef = useRef<HTMLDivElement>(null);
    const inactivosRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const target = tab === 'inactivos' ? inactivosRef.current : activosRef.current;
        target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, [tab]);

    return (
        <>
            <div className="md:hidden">
                <HeroLayout>
                    <div className="flex items-center justify-between w-full">
                        <BackButton />
                    </div>
                    <div className="flex items-center flex-col justify-center">
                        <Ticket className="text-white mb-2" size={40} />
                        <h3 className="text-3xl font-bold text-white">Cupones</h3>
                    </div>
                </HeroLayout>
            </div>

            <div className="hidden md:block">
                <div className="space-y-6">
                    <GradientCard>
                        <div className="flex items-start flex-col gap-4">
                            <BackButton />
                            <div className="flex items-center gap-3">
                                <h1 className="text-[var(--violet)] text-2xl font-bold">
                                    Cupones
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
                                    Tus beneficios
                                </h2>
                                <p className="text-gray-600 text-sm">
                                    Descubre y utiliza cupones exclusivos en tus comercios favoritos
                                </p>
                            </div>
                        </div>
                    </GradientCard>
                </div>
            </div>

            <MobileLayout>
                <div className="flex gap-2 mb-4">
                    <button
                        type="button"
                        onClick={() => setTab('activos')}
                        className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                            tab === 'activos'
                                ? 'bg-[var(--violet)] text-white'
                                : 'bg-[var(--violet-50)] text-[var(--violet)]'
                        }`}
                    >
                        Activos
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab('inactivos')}
                        className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                            tab === 'inactivos'
                                ? 'bg-[var(--violet)] text-white'
                                : 'bg-[var(--violet-50)] text-[var(--violet)]'
                        }`}
                    >
                        Canjeados
                    </button>
                </div>

                <div ref={activosRef}>
                    <Section title="Tus cupones">
                        <CardCuponContainer tipo="activos" />
                    </Section>
                </div>

                <div ref={inactivosRef}>
                    <Section title="Cupones canjeados">
                        <CardCuponContainer tipo="inactivos" />
                    </Section>
                </div>
            </MobileLayout>

            <CuponModal />
        </>
    );
}
