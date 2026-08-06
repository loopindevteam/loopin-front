"use client";

import BackButton from "@/components/ui/buttons/BackButton";
import GradientCard from "@/components/GradientCard";
import HeroLayout from "@/components/layouts/HeroLayout";
import { UserCircle } from "lucide-react";

export default function PerfilDatosHeader() {
    return (
        <>
            <div className="mb-6 hidden md:block">
                <GradientCard>
                    <div className="flex items-center justify-between">
                        <div className="flex flex-col items-start gap-4">
                            <BackButton />
                            <div>
                                <h1 className="text-xl font-semibold text-[var(--lp-color-text)] md:text-2xl">
                                    Mis datos personales
                                </h1>
                                <p className="mt-1 text-sm text-[var(--lp-color-text-secondary)]">
                                    Tu información de cuenta
                                </p>
                            </div>
                        </div>
                        <UserCircle size={24} className="text-[var(--lp-color-action-primary)]" />
                    </div>
                </GradientCard>
            </div>

            <div className="md:hidden">
                <HeroLayout>
                    <div className="flex w-full items-center justify-between">
                        <BackButton />
                    </div>
                    <div className="flex w-full flex-col items-center gap-1">
                        <UserCircle size={28} className="text-white" />
                        <h3 className="text-center text-2xl font-bold text-white">
                            Mis datos personales
                        </h3>
                    </div>
                    <p data-hero-expand className="text-center text-sm text-white/80">
                        Tu información de cuenta
                    </p>
                </HeroLayout>
            </div>
        </>
    );
}
