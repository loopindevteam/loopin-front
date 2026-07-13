"use client";

import BackButton from "@/components/ui/buttons/BackButton";
import GradientCard from "@/components/GradientCard";
import HeroLayout from "@/components/layouts/HeroLayout";
import { UserCircle } from "lucide-react";

export default function PerfilDatosHeader() {
    return (
        <>
            <div className="hidden md:block mb-6">
                <GradientCard>
                    <div className="flex items-center justify-between">
                        <div className="flex items-start gap-4 flex-col">
                            <BackButton />
                            <div>
                                <h1 className="text-[var(--violet)] text-2xl font-bold">
                                    Mis datos personales
                                </h1>
                                <p className="text-gray-600 text-sm mt-1">
                                    Tu información de cuenta
                                </p>
                            </div>
                        </div>
                        <UserCircle size={24} className="text-[var(--violet)]" />
                    </div>
                </GradientCard>
            </div>

            <div className="md:hidden">
                <HeroLayout className="py-6 gap-4">
                    <div className="flex items-center justify-between w-full">
                        <BackButton />
                    </div>
                    <div className="flex items-center flex-col gap-2 w-full">
                        <UserCircle size={28} className="text-white" />
                        <h3 className="text-2xl font-bold text-white text-center">
                            Mis datos personales
                        </h3>
                        <p className="text-sm text-white/80">Tu información de cuenta</p>
                    </div>
                </HeroLayout>
            </div>
        </>
    );
}
