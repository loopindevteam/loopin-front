"use client";

import SideBarProfileSection from "@/components/SideBarProfileSection";
import SideBarNav from "@/components/SideBarNav";
import SideBarFooter from "@/components/SideBarFooter";
import type { SideBarNavItem } from "@/components/sideBarTypes";

interface SideBarDesktopProps {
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

export default function SideBarDesktop({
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
}: SideBarDesktopProps) {
    return (
        <aside
            className={`hidden md:flex ${isExpanded ? "w-80" : "w-20"
                } fixed top-0 left-0 h-screen border-r border-gray-200 flex-col shadow-lg transition-all duration-300 overflow-y-auto`}
            style={{ background: "var(--lp-gradient-brand)" }}
        >
            <div
                className={`${isExpanded ? "p-6" : "p-3"} border-b border-white/20`}
            >
                <SideBarProfileSection
                    isExpanded={isExpanded}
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
                />
            </div>

            <SideBarNav
                navItems={navItems}
                pathname={pathname}
                search={search}
                isExpanded={isExpanded}
                activeLayoutId="activeIndicator"
            />

            {isExpanded && <SideBarFooter />}
        </aside>
    );
}
