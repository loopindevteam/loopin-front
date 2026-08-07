"use client";

import Image from "next/image";
import { Gift, Ticket, LogOut, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useAvatarPreference } from "@/hooks/useAvatarPreference";
import { panelGlassBtnClass } from "@/lib/ui/panelChrome";

interface SideBarProfileSectionProps {
    isExpanded: boolean;
    nombreCompleto: string;
    goToPerfil: () => void;
    toggleSidebar: () => void;
    handleOpenBirthdayModal: () => void;
    handleOpenCuponModal: () => void;
    handleLogout: () => void;
    collapseIcon?: "chevron-left" | "x";
}

export default function SideBarProfileSection({
    isExpanded,
    nombreCompleto,
    goToPerfil,
    toggleSidebar,
    handleOpenBirthdayModal,
    handleOpenCuponModal,
    handleLogout,
    collapseIcon = "chevron-left",
}: SideBarProfileSectionProps) {
    const CollapseIcon = collapseIcon === "x" ? X : ChevronLeft;
    const { avatarSrc } = useAvatarPreference();

    if (!isExpanded) {
        return (
            <div className="flex flex-col items-center space-y-3">
                <button
                    type="button"
                    className="h-11 w-11 cursor-pointer overflow-hidden rounded-full border-0 bg-white/10 p-0 shadow-md transition-all hover:ring-2 hover:ring-white/30"
                    onClick={goToPerfil}
                    aria-label="Ir al perfil"
                >
                    <Image
                        src={avatarSrc}
                        alt=""
                        width={36}
                        height={36}
                        sizes="36px"
                        className="h-full w-full object-cover"
                    />
                </button>

                <button
                    type="button"
                    onClick={handleOpenBirthdayModal}
                    className={panelGlassBtnClass("default")}
                    aria-label="Regalo de cumpleaños"
                    title="Regalo de cumpleaños"
                >
                    <Gift size={16} />
                </button>

                <button
                    type="button"
                    onClick={handleOpenCuponModal}
                    className={panelGlassBtnClass("default")}
                    aria-label="Tengo un código de puntos"
                    title="Tengo un código de puntos"
                >
                    <Ticket size={16} />
                </button>

                <button
                    type="button"
                    onClick={toggleSidebar}
                    className="flex h-10 w-10 items-center justify-center rounded-lg p-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                >
                    <ChevronRight className="h-4 w-4" />
                </button>
            </div>
        );
    }

    return (
        <>
            <div className="mb-4 flex items-center gap-3">
                <button
                    type="button"
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 border-0 bg-transparent p-0 text-left"
                    onClick={goToPerfil}
                    aria-label="Ir al perfil"
                >
                    <div className="h-14 w-14 flex-shrink-0 cursor-pointer overflow-hidden rounded-full bg-white/10 shadow-md transition-all hover:ring-2 hover:ring-white/30">
                        <Image
                            src={avatarSrc}
                            alt=""
                            width={56}
                            height={56}
                            sizes="56px"
                            className="h-full w-full object-cover"
                        />
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="text-sm text-white/80">¡Bienvenido</p>
                        <h1 className="truncate text-xl font-bold text-white">
                            {nombreCompleto}!
                        </h1>
                    </div>
                </button>
                <button
                    type="button"
                    onClick={toggleSidebar}
                    className="flex-shrink-0 rounded-lg p-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                    aria-label="Cerrar menú"
                >
                    <CollapseIcon className="h-4 w-4" />
                </button>
            </div>

            <div className="flex w-full flex-col gap-2">
                <div className="flex w-full gap-2">
                    <button
                        type="button"
                        onClick={handleOpenBirthdayModal}
                        className={`shrink-0 ${panelGlassBtnClass("default")}`}
                        aria-label="Regalo de cumpleaños"
                        title="Regalo de cumpleaños"
                    >
                        <Gift size={16} />
                    </button>
                    <button
                        type="button"
                        onClick={handleOpenCuponModal}
                        className={`min-w-0 flex-1 ${panelGlassBtnClass("default")}`}
                        aria-label="Tengo un código de puntos"
                    >
                        <Ticket size={16} />
                        Tengo un código
                    </button>
                </div>

                <button
                    type="button"
                    onClick={handleLogout}
                    className={`w-full ${panelGlassBtnClass("danger")}`}
                >
                    <LogOut size={16} />
                    Salir
                </button>
            </div>
        </>
    );
}
