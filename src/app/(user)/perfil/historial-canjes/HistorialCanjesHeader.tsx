"use client";

import BackButton from "@/components/ui/buttons/BackButton";
import GradientCard from "@/components/GradientCard";
import HeroLayout from "@/components/layouts/HeroLayout";
import { History } from "lucide-react";

export default function HistorialCanjesHeader() {
    return (
        <>
            <div className="hidden md:block mb-6">
                <GradientCard>
                    <div className="flex items-center justify-between">
                        <div className="flex items-start gap-4 flex-col">
                            <BackButton />
                            <div>
                                <h1 className="text-[var(--violet)] text-2xl font-bold">
                                    Historial de canjes
                                </h1>
                                <p className="text-gray-600 text-sm mt-1">
                                    Revisa todos tus canjes realizados
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <History size={24} className="text-[var(--violet)]" />
                        </div>
                    </div>
                </GradientCard>
            </div>

            <div className="md:hidden">
                <HeroLayout>
                    <div className="flex items-center justify-between w-full">
                        <BackButton />
                        <span className="flex items-center justify-center gap-2" />
                    </div>
                    <div className="flex items-center flex-col gap-4 w-full">
                        <div className="flex flex-col items-center justify-center">
                            <History size={30} className="mb-2" />
                            <h3 className="text-3xl font-bold text-white">
                                Historial de canjes
                            </h3>
                            <p className="text-sm text-white/80">Tus canjes realizados</p>
                        </div>
                    </div>
                </HeroLayout>
            </div>
        </>
    );
}
