"use client";

import { Menu, X } from "lucide-react";
import SideBarProfileSection from "@/components/SideBarProfileSection";
import SideBarNav from "@/components/SideBarNav";
import SideBarFooter from "@/components/SideBarFooter";
import type { SideBarNavItem } from "@/components/sideBarTypes";
import { UserIdentityMark } from "@/components/ui/UserIdentityMark";

interface SideBarMobileProps {
    isExpanded: boolean;
    toggleSidebar: () => void;
    nombreCompleto: string;
    nombre?: string;
    apellido?: string;
    username?: string;
    cliId?: number | null;
    email?: string;
    goToPerfil: () => void;
    handleOpenBirthdayModal: () => void;
    handleOpenCuponModal: () => void;
    handleLogout: () => void;
    navItems: SideBarNavItem[];
    pathname: string;
    search: string;
}

export default function SideBarMobile({
    isExpanded,
    toggleSidebar,
    nombreCompleto,
    nombre,
    apellido,
    username,
    cliId,
    email,
    goToPerfil,
    handleOpenBirthdayModal,
    handleOpenCuponModal,
    handleLogout,
    navItems,
    pathname,
    search,
}: SideBarMobileProps) {
    return (
        <>
            <nav
                className="md:hidden fixed top-0 left-0 right-0 z-[9999] border-b border-white/20 shadow-lg"
                style={{ background: "var(--lp-gradient-brand)" }}
            >
                <div className="flex items-center justify-between px-4 py-3 h-16">
                    <button
                        type="button"
                        onClick={toggleSidebar}
                        className="p-2 rounded-lg text-white hover:bg-white/10 transition-colors"
                        aria-label="Toggle menu"
                    >
                        {isExpanded ? (
                            <X className="w-6 h-6" />
                        ) : (
                            <Menu className="w-6 h-6" />
                        )}
                    </button>

                    <button
                        type="button"
                        className="flex cursor-pointer items-center border-0 bg-transparent p-0 transition-opacity hover:opacity-80"
                        onClick={goToPerfil}
                        aria-label="Ir al perfil"
                    >
                        <UserIdentityMark
                            nombre={nombre}
                            apellido={apellido}
                            nombreCompleto={nombreCompleto}
                            username={username}
                            email={email}
                            cliId={cliId}
                            size={36}
                            tone="onBrand"
                            showDetails={false}
                        />
                    </button>
                </div>
            </nav>

            {isExpanded && (
                <button
                    type="button"
                    aria-label="Cerrar menú"
                    className="md:hidden fixed inset-0 bg-black/50 z-[9898] transition-opacity duration-300 border-0 p-0 cursor-default"
                    onClick={toggleSidebar}
                />
            )}

            <aside
                className={`md:hidden fixed top-0 left-0 h-screen border-r border-gray-200 flex flex-col shadow-lg transition-all duration-300 overflow-y-auto z-[9899] ${
                    isExpanded ? "w-80 translate-x-0" : "-translate-x-full"
                }`}
                style={{ background: "var(--lp-gradient-brand)" }}
            >
                <div className="p-6 border-b border-white/20">
                    <SideBarProfileSection
                        isExpanded
                        nombreCompleto={nombreCompleto}
                        nombre={nombre}
                        apellido={apellido}
                        username={username}
                        cliId={cliId}
                        email={email}
                        goToPerfil={goToPerfil}
                        toggleSidebar={toggleSidebar}
                        handleOpenBirthdayModal={handleOpenBirthdayModal}
                        handleOpenCuponModal={handleOpenCuponModal}
                        handleLogout={handleLogout}
                        collapseIcon="x"
                    />
                </div>

                <SideBarNav
                    navItems={navItems}
                    pathname={pathname}
                    search={search}
                    isExpanded
                    activeLayoutId="activeIndicatorMobile"
                    onLinkClick={toggleSidebar}
                />

                {isExpanded ? <SideBarFooter /> : null}
            </aside>
        </>
    );
}
