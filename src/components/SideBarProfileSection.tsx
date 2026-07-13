"use client";

import Image from "next/image";
import { Gift, IdCard, LogOut, ChevronLeft, ChevronRight, X } from "lucide-react";
import Button from "@/components/ui/buttons/Button";

interface SideBarProfileSectionProps {
    isExpanded: boolean;
    nombreCompleto: string;
    goToPerfil: () => void;
    toggleSidebar: () => void;
    handleOpenCuponModal: () => void;
    goToCredencials: () => void;
    handleLogout: () => void;
    collapseIcon?: "chevron-left" | "x";
}

export default function SideBarProfileSection({
    isExpanded,
    nombreCompleto,
    goToPerfil,
    toggleSidebar,
    handleOpenCuponModal,
    goToCredencials,
    handleLogout,
    collapseIcon = "chevron-left",
}: SideBarProfileSectionProps) {
    const CollapseIcon = collapseIcon === "x" ? X : ChevronLeft;

    if (!isExpanded) {
        return (
            <div className="flex flex-col items-center space-y-3">
                <button
                    type="button"
                    className="w-11 h-11 rounded-full overflow-hidden shadow-md bg-white/10 cursor-pointer hover:ring-2 hover:ring-white/30 transition-all border-0 p-0"
                    onClick={goToPerfil}
                    aria-label="Ir al perfil"
                >
                    <Image
                        src="/imgs/foto-perfil.jpg"
                        alt="perfil del usuario"
                        width={36}
                        height={36}
                        className="w-full h-full object-cover"
                    />
                </button>

                <button
                    type="button"
                    onClick={toggleSidebar}
                    className="p-2 rounded-lg text-white/80 hover:bg-white/10 hover:text-white transition-colors w-10 h-10 flex items-center justify-center"
                >
                    <ChevronRight className="w-4 h-4" />
                </button>
            </div>
        );
    }

    return (
        <>
            <div className="flex items-center gap-3 mb-4">
                <button
                    type="button"
                    className="flex items-center gap-3 flex-1 min-w-0 bg-transparent border-0 p-0 text-left cursor-pointer"
                    onClick={goToPerfil}
                    aria-label="Ir al perfil"
                >
                    <div
                        className="w-14 h-14 rounded-full overflow-hidden shadow-md flex-shrink-0 bg-white/10 cursor-pointer hover:ring-2 hover:ring-white/30 transition-all"
                    >
                        <Image
                            src="/imgs/foto-perfil.jpg"
                            alt="perfil del usuario"
                            width={56}
                            height={56}
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-white/80 text-sm">¡Bienvenido</p>
                        <h1 className="text-white text-xl font-bold truncate">
                            {nombreCompleto}!
                        </h1>
                    </div>
                </button>
                <button
                    type="button"
                    onClick={toggleSidebar}
                    className="p-2 rounded-lg text-white/80 hover:bg-white/10 hover:text-white transition-colors flex-shrink-0"
                    aria-label="Cerrar menú"
                >
                    <CollapseIcon className="w-4 h-4" />
                </button>
            </div>

            <div className="flex gap-2 flex-col w-full">
                <div className="flex gap-2 w-full mx-auto">
                    <Button
                        variant="glass"
                        onClick={handleOpenCuponModal}
                        className="w-1/4"
                    >
                        <Gift size={22} />
                    </Button>
                    <Button
                        variant="glass"
                        onClick={goToCredencials}
                        className="w-3/4"
                    >
                        <IdCard size={22} />
                        Credenciales
                    </Button>
                </div>

                <Button variant="glass-danger" onClick={handleLogout}>
                    <LogOut size={16} />
                    Salir
                </Button>
            </div>
        </>
    );
}
