"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Home, User, Compass, Store, LogOut, ChevronLeft, ChevronRight, Gift, IdCard, CirclePercentIcon, Menu, X } from "lucide-react";
import { motion } from "framer-motion";
import { useUserSidebar } from "@/context/UserSideBarContext";
import { useAuth } from "@/hooks/useAuth";
import { useUserProfile } from "@/hooks/userProfile";
import { useSucursales, useSucursalesCliente } from "@/hooks/useSucursales";
import Button from "./ui/buttons/Button";
import { useModalStore } from "@/stores/useModalStore";
import toast from "react-hot-toast";

export default function Sidebar() {
    const { logout } = useAuth();
    const pathname = usePathname();
    const router = useRouter();

    const { nombreCompleto, isLoading: profileLoading } = useUserProfile();
    const { isExpanded, toggleSidebar, setIsExpanded } = useUserSidebar();
    const {
        totalSucursales: totalSucursalesCliente,
        loading: loadingSucursalesCliente,
    } = useSucursalesCliente();
    const { totalSucursales, loading: loadingSucursales } = useSucursales();

    const displayName =
        profileLoading && !nombreCompleto.trim()
            ? "…"
            : nombreCompleto.trim() || "Usuario";

    // Cerrar sidebar por defecto en mobile
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 768) {
                setIsExpanded(false);
            }
        };
        
        // Verificar al montar
        handleResize();
        
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [setIsExpanded]);

    const openModal = useModalStore((state) => state.openModal);

    const goToCredencials = () => {
        router.push('/perfil/credenciales');
    };

    const handleOpenCuponModal = () => {
        openModal("birthday-gift");
    };

    const goToPerfil = () => router.push('/perfil');

    const navItems = [
        {
            href: "/home",
            icon: <Home size={22} />,
            label: "Home",
            description: "Promociones y ofertas"
        },
        {
            href: "/promociones",
            icon: <CirclePercentIcon size={22} />,
            label: "Promos",
            description: "Todas las promociones"
        },
        {
            href: "/comercios",
            icon: <Store size={22} />,
            label: "Comercios",
            description: "Tus comercios adheridos",
            badge: loadingSucursalesCliente ? undefined : totalSucursalesCliente,
            badgeLoading: loadingSucursalesCliente,
            badgeColor: "bg-[var(--rose)]"
        },
        {
            href: "/explorar",
            icon: <Compass size={22} />,
            label: "Explorar",
            description: "Descubrí lugares nuevos",
            badge: loadingSucursales ? undefined : totalSucursales,
            badgeLoading: loadingSucursales,
            badgeColor: "bg-[var(--rose)]"
        },
        {
            href: "/perfil",
            icon: <User size={22} />,
            label: "Perfil",
            description: "Configuración y datos"
        },
    ];

    const handleLogout = () => {
        const toastId = toast.loading("Cerrando sesión....");
        setTimeout(() => {
            toast.success("Cierre de sesión exitoso", { id: toastId });
            logout();
        }, 1300);
    }

    return (
        <>
            {/* Mobile Navbar - Sticky at top */}
            <nav className="md:hidden fixed top-0 left-0 right-0 z-[9999] bg-[var(--violet)] border-b border-white/20 shadow-lg">
                <div className="flex items-center justify-between px-4 py-3 h-16">
                    {/* Hamburger menu on left */}
                    <button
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

                    {/* User info on right */}
                    <div 
                        className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={goToPerfil}
                    >
                        <span className="text-white font-medium text-sm truncate max-w-[120px]">
                            {displayName}
                        </span>
                        <div className="w-9 h-9 rounded-full overflow-hidden shadow-md bg-white/10 ring-2 ring-white/20">
                            <img
                                src="/imgs/foto-perfil.jpg"
                                alt="perfil del usuario"
                                className="w-full h-full object-cover"
                            />
                        </div>
                    </div>
                </div>
            </nav>

            {/* Overlay for mobile when sidebar is expanded */}
            {isExpanded && (
                <div
                    className="md:hidden fixed inset-0 bg-black/50 z-[9898] transition-opacity duration-300"
                    onClick={toggleSidebar}
                />
            )}

            {/* Desktop Sidebar */}
            <aside
                className={`hidden md:flex ${isExpanded ? "w-80" : "w-20"
                    } fixed top-0 left-0 h-screen bg-[var(--violet)] border-r border-gray-200 flex-col shadow-lg transition-all duration-300 overflow-y-auto`}
            >
            {/* Header del perfil */}
            <div
                className={`${isExpanded ? "p-6" : "p-3"} border-b border-white/20`}
            >
                {isExpanded ? (
                    // Vista expandida
                    <>
                        <div className="flex items-center gap-3 mb-4 cursor-pointer">
                            <div 
                                className="w-14 h-14 rounded-full overflow-hidden shadow-md flex-shrink-0 bg-white/10 cursor-pointer hover:ring-2 hover:ring-white/30 transition-all"
                                onClick={goToPerfil}
                            >
                                <img
                                    src="/imgs/foto-perfil.jpg"
                                    alt="perfil del usuario"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="flex-1 min-w-0" onClick={goToPerfil}>
                                <p className="text-white/80 text-sm">¡Bienvenido</p>
                                <h1 className="text-white text-xl font-bold truncate">
                                    {displayName}!
                                </h1>
                            </div>
                            <button
                                onClick={toggleSidebar}
                                className="p-2 rounded-lg text-white/80 hover:bg-white/10 hover:text-white transition-colors flex-shrink-0"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Acciones rápidas */}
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
                ) : (
                    // Vista minimizada
                    <div className="flex flex-col items-center space-y-3">
                        <div 
                            className="w-11 h-11 rounded-full overflow-hidden shadow-md bg-white/10 cursor-pointer hover:ring-2 hover:ring-white/30 transition-all"
                            onClick={goToPerfil}
                        >
                            <img
                                src="/imgs/foto-perfil.jpg"
                                alt="perfil del usuario"
                                className="w-full h-full object-cover"
                            />
                        </div>

                        <button
                            onClick={toggleSidebar}
                            className="p-2 rounded-lg text-white/80 hover:bg-white/10 hover:text-white transition-colors w-10 h-10 flex items-center justify-center"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                )}
            </div>

            {/* Navegación principal */}
            <nav className={`flex-1 ${isExpanded ? "p-6" : "p-3"}`}>
                {isExpanded && (
                    <h2 className="text-white/70 text-xs uppercase tracking-wider font-semibold mb-4">
                        Navegación
                    </h2>
                )}
                <ul className="space-y-2">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    className={`flex items-center ${isExpanded ? "gap-3 px-4" : "justify-center px-2"
                                        } py-3 rounded-xl transition-all duration-200 group relative ${isActive
                                            ? "bg-white text-[var(--violet)] shadow-lg"
                                            : "text-white/80 hover:bg-white/10 hover:text-white"
                                        }`}
                                    title={!isExpanded ? item.label : undefined}
                                >
                                    <span
                                        className={`transition-all duration-200 ${isActive ? "scale-110" : "group-hover:scale-105"
                                            }`}
                                    >
                                        {item.icon}
                                    </span>

                                    {isExpanded && (
                                        <>
                                            <div className="flex-1">
                                                <div className="font-medium">{item.label}</div>
                                                <div
                                                    className={`text-xs ${isActive
                                                        ? "text-[var(--violet)]/70"
                                                        : "text-white/60"
                                                        }`}
                                                >
                                                    {item.description}
                                                </div>
                                            </div>

                                            {(item.badgeLoading || item.badge !== undefined) && (
                                                <span
                                                    className={`min-w-[1.75rem] px-2 py-1 text-xs font-semibold rounded-full text-center ${item.badgeColor || "bg-white/20"
                                                        } ${isActive ? "text-white" : "text-white"}`}
                                                    aria-busy={item.badgeLoading || undefined}
                                                >
                                                    {item.badgeLoading ? "…" : item.badge}
                                                </span>
                                            )}

                                            {isActive && (
                                                <motion.div
                                                    className="ml-2 w-2 h-2 bg-[var(--violet)] rounded-full"
                                                    layoutId="activeIndicator"
                                                    transition={{
                                                        type: "spring",
                                                        stiffness: 300,
                                                        damping: 30,
                                                    }}
                                                />
                                            )}
                                        </>
                                    )}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
                {/* <CuponPuntosComponent /> */}
            </nav>

            {/* Footer */}
            {isExpanded && (
                <div className="p-6 border-t border-white/20">
                    <div className="text-center">
                        <img
                            src="/logos/logo-white.svg"
                            alt="Logo"
                            className="w-20 h-8 mx-auto opacity-70 hover:opacity-90 transition-opacity duration-200"
                        />
                        <p className="text-white/60 text-xs mt-2">© 2025 Loopin</p>
                    </div>
                </div>
            )}
            </aside>

            {/* Mobile Sidebar Drawer */}
            <aside
                className={`md:hidden fixed top-0 left-0 h-screen bg-[var(--violet)] border-r border-gray-200 flex flex-col shadow-lg transition-all duration-300 overflow-y-auto z-[9899] ${
                    isExpanded ? "w-80 translate-x-0" : "-translate-x-full"
                }`}
            >
                {/* Header del perfil */}
                <div className="p-6 border-b border-white/20">
                    <div className="flex items-center gap-3 mb-4 cursor-pointer">
                        <div 
                            className="w-14 h-14 rounded-full overflow-hidden shadow-md flex-shrink-0 bg-white/10 cursor-pointer hover:ring-2 hover:ring-white/30 transition-all"
                            onClick={goToPerfil}
                        >
                            <img
                                src="/imgs/foto-perfil.jpg"
                                alt="perfil del usuario"
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <div className="flex-1 min-w-0" onClick={goToPerfil}>
                            <p className="text-white/80 text-sm">¡Bienvenido</p>
                            <h1 className="text-white text-xl font-bold truncate">
                                {displayName}!
                            </h1>
                        </div>
                        <button
                            onClick={toggleSidebar}
                            className="p-2 rounded-lg text-white/80 hover:bg-white/10 hover:text-white transition-colors flex-shrink-0"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Acciones rápidas */}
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
                </div>

                {/* Navegación principal */}
                <nav className="flex-1 p-6">
                    <h2 className="text-white/70 text-xs uppercase tracking-wider font-semibold mb-4">
                        Navegación
                    </h2>
                    <ul className="space-y-2">
                        {navItems.map((item) => {
                            const isActive = pathname === item.href;
                            return (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        onClick={toggleSidebar}
                                        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative ${
                                            isActive
                                                ? "bg-white text-[var(--violet)] shadow-lg"
                                                : "text-white/80 hover:bg-white/10 hover:text-white"
                                        }`}
                                    >
                                        <span
                                            className={`transition-all duration-200 ${
                                                isActive ? "scale-110" : "group-hover:scale-105"
                                            }`}
                                        >
                                            {item.icon}
                                        </span>

                                        <div className="flex-1">
                                            <div className="font-medium">{item.label}</div>
                                            <div
                                                className={`text-xs ${
                                                    isActive
                                                        ? "text-[var(--violet)]/70"
                                                        : "text-white/60"
                                                }`}
                                            >
                                                {item.description}
                                            </div>
                                        </div>

                                        {(item.badgeLoading || item.badge !== undefined) && (
                                            <span
                                                className={`min-w-[1.75rem] px-2 py-1 text-xs font-semibold rounded-full text-center ${
                                                    item.badgeColor || "bg-white/20"
                                                } text-white`}
                                                aria-busy={item.badgeLoading || undefined}
                                            >
                                                {item.badgeLoading ? "…" : item.badge}
                                            </span>
                                        )}

                                        {isActive && (
                                            <motion.div
                                                className="ml-2 w-2 h-2 bg-[var(--violet)] rounded-full"
                                                layoutId="activeIndicatorMobile"
                                                transition={{
                                                    type: "spring",
                                                    stiffness: 300,
                                                    damping: 30,
                                                }}
                                            />
                                        )}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                {/* Footer */}
                <div className="p-6 border-t border-white/20">
                    <div className="text-center">
                        <img
                            src="/logos/logo-white.svg"
                            alt="Logo"
                            className="w-20 h-8 mx-auto opacity-70 hover:opacity-90 transition-opacity duration-200"
                        />
                        <p className="text-white/60 text-xs mt-2">© 2025 Loopin</p>
                    </div>
                </div>
            </aside>
        </>
    );
}