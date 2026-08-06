"use client";

import HeroLayout from "@/components/layouts/HeroLayout";
import BackButton from "@/components/ui/buttons/BackButton";
import Button from "@/components/ui/buttons/Button";
import ProfileAvatarPicker from "@/components/ProfileAvatarPicker";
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
            <HeroLayout>
                <div className="flex w-full items-center justify-between">
                    <BackButton />
                </div>

                <div className="flex w-full items-center gap-4">
                    <ProfileAvatarPicker
                        label={displayName}
                        size={72}
                        editable
                    />
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <h3 className="truncate text-lg font-semibold leading-tight text-white">
                            {displayName}
                        </h3>
                        {email ? (
                            <p className="truncate text-sm text-white/80">{email}</p>
                        ) : null}
                    </div>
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
