"use client";

import BackButton from "@/components/ui/buttons/BackButton";
import GradientCard from "@/components/GradientCard";
import HeroLayout from "@/components/layouts/HeroLayout";
import { History } from "lucide-react";

interface HistorialCanjesHeaderProps {
    totalCount?: number;
}

export default function HistorialCanjesHeader({
    totalCount = 0,
}: HistorialCanjesHeaderProps) {
    return (
        <>
            <div className="mb-6 hidden md:block">
                <GradientCard>
                    <div className="flex items-center justify-between">
                        <div className="flex flex-col items-start gap-4">
                            <BackButton />
                            <div>
                                <h1 className="text-xl font-semibold text-[var(--lp-color-text)] md:text-2xl">
                                    Historial de canjes
                                </h1>
                                <p className="mt-1 text-sm text-[var(--lp-color-text-secondary)]">
                                    {totalCount} canje{totalCount === 1 ? "" : "s"} realizados
                                </p>
                            </div>
                        </div>
                        <History size={24} className="text-[var(--lp-color-action-primary)]" />
                    </div>
                </GradientCard>
            </div>

            <div className="md:hidden">
                <HeroLayout>
                    <div className="flex w-full items-center justify-between">
                        <BackButton />
                        <span className="rounded-full bg-black/20 px-3 py-1 text-xs font-semibold text-white">
                            {totalCount}
                        </span>
                    </div>
                    <div className="flex flex-col items-center justify-center">
                        <History size={28} className="mb-1 text-white" />
                        <h3 className="text-2xl font-bold text-white">Historial de canjes</h3>
                    </div>
                    <p data-hero-expand className="text-center text-sm text-white/80">
                        Tus canjes realizados
                    </p>
                </HeroLayout>
            </div>
        </>
    );
}
