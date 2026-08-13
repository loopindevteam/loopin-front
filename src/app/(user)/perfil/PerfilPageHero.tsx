"use client";

import HeroLayout from "@/components/layouts/HeroLayout";
import BackButton from "@/components/ui/buttons/BackButton";
import Button from "@/components/ui/buttons/Button";
import { UserIdentityMark } from "@/components/ui/UserIdentityMark";
import { MapPin, Ticket } from "lucide-react";

interface PerfilPageHeroProps {
    nombre?: string;
    apellido?: string;
    nombreCompleto: string;
    username?: string;
    cliId?: number | null;
    email: string;
    localidad?: string;
    onOpenCuponModal: () => void;
}

export default function PerfilPageHero({
    nombre,
    apellido,
    nombreCompleto,
    username,
    cliId,
    email,
    localidad,
    onOpenCuponModal,
}: PerfilPageHeroProps) {
    return (
        <div className="md:hidden">
            <HeroLayout>
                <div className="mb-2 flex w-full items-center justify-between">
                    <BackButton />
                </div>

                <div className="flex w-full items-center gap-4">
                    <UserIdentityMark
                        nombre={nombre}
                        apellido={apellido}
                        nombreCompleto={nombreCompleto}
                        username={username}
                        email={email}
                        cliId={cliId}
                        size={72}
                        tone="onBrand"
                        nameClassName="text-xl"
                    />
                </div>

                <div data-hero-expand className="flex w-full flex-col gap-3">
                    {localidad ? (
                        <span className="inline-flex items-center gap-1 text-xs text-white/70">
                            <MapPin className="size-3 shrink-0" />
                            {localidad}
                        </span>
                    ) : null}
                    <Button
                        variant="light"
                        size="md"
                        fullWidth
                        className="py-3.5 text-sm !border-white/30 !bg-white/20 !text-white hover:!bg-white/30 hover:!text-white"
                        onClick={onOpenCuponModal}
                    >
                        <Ticket className="size-4 shrink-0" />
                        Tengo un código de puntos!
                    </Button>
                </div>
            </HeroLayout>
        </div>
    );
}
