"use client";

import Image from "next/image";
import HeroLayout from "@/components/layouts/HeroLayout";
import BackButton from "@/components/ui/buttons/BackButton";
import Button from "@/components/ui/buttons/Button";
import { MapPin, Ticket } from "lucide-react";

interface PerfilPageHeroProps {
    displayName: string;
    email: string;
    localidad?: string;
    onOpenCuponModal: () => void;
}

export default function PerfilPageHero({
    displayName,
    email,
    localidad,
    onOpenCuponModal,
}: PerfilPageHeroProps) {
    return (
        <div className="md:hidden">
            <HeroLayout className="py-6 gap-4">
                <div className="flex items-center justify-between w-full">
                    <BackButton />
                </div>

                <div className="flex items-center gap-4 w-full">
                    <Image
                        src="/user-default.webp"
                        alt=""
                        width={72}
                        height={72}
                        className="h-[4.5rem] w-[4.5rem] shrink-0 rounded-full bg-[var(--violet-100)] object-cover p-1.5"
                    />
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <h3 className="text-lg font-semibold text-white leading-tight truncate">
                            {displayName}
                        </h3>
                        {email && (
                            <p className="text-sm text-white/80 truncate">{email}</p>
                        )}
                        {localidad && (
                            <span className="inline-flex items-center gap-1 text-xs text-white/70">
                                <MapPin className="size-3 shrink-0" />
                                {localidad}
                            </span>
                        )}
                    </div>
                </div>

                <Button
                    variant="light"
                    size="md"
                    fullWidth
                    className="py-3.5 text-sm"
                    onClick={onOpenCuponModal}
                >
                    <Ticket className="size-4 shrink-0" />
                    Tengo un código!
                </Button>
            </HeroLayout>
        </div>
    );
}
