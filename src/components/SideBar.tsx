"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Home, User, Compass, Ticket, CreditCard, Store } from "lucide-react";
import { useUserSidebar } from "@/context/UserSideBarContext";
import { useAuth } from "@/hooks/useAuth";
import { useUserProfile } from "@/hooks/userProfile";
import { useSucursales, useSucursalesCliente } from "@/hooks/useSucursales";
import { useModalStore } from "@/stores/useModalStore";
import toast from "react-hot-toast";
import SideBarMobile from "@/components/SideBarMobile";
import SideBarDesktop from "@/components/SideBarDesktop";
import type { SideBarNavItem } from "@/components/sideBarTypes";

export default function Sidebar() {
    const { logout } = useAuth();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const search = searchParams.toString();
    const router = useRouter();

    const { nombreCompleto, nombre, apellido, username, cliId, email } = useUserProfile();
    const { isExpanded, toggleSidebar, setIsExpanded } = useUserSidebar();
    const { totalSucursales: totalSucursalesCliente } = useSucursalesCliente();
    const { totalSucursales } = useSucursales();

    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 768) {
                setIsExpanded(false);
            }
        };

        handleResize();

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [setIsExpanded]);

    const openModal = useModalStore((state) => state.openModal);

    const handleOpenBirthdayModal = () => {
        openModal("birthday-gift");
    };

    const handleOpenCuponModal = () => {
        openModal("cupon-puntos");
    };

    const goToPerfil = () => router.push('/perfil');

    /** Same destinations as mobile cliente tabs (+ comercios as desktop extra). */
    const navItems: SideBarNavItem[] = [
        {
            href: "/home",
            icon: <Home size={22} />,
            label: "Inicio",
            description: "Tu feed y ofertas"
        },
        {
            href: "/explorar",
            icon: <Compass size={22} />,
            label: "Explorar",
            description: "Descubrí lugares nuevos",
            badge: totalSucursales,
            badgeColor: "bg-[var(--rose)]"
        },
        {
            href: "/cupones",
            icon: <Ticket size={22} />,
            label: "Cupones",
            description: "Tus cupones activos"
        },
        {
            href: "/perfil/credenciales",
            icon: <CreditCard size={22} />,
            label: "Credenciales",
            description: "Tarjetas de fidelidad"
        },
        {
            href: "/explorar?mine=1",
            icon: <Store size={22} />,
            label: "Comercios",
            description: "Tus comercios adheridos",
            badge: totalSucursalesCliente,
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
    };

    const sharedProps = {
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
    };

    return (
        <>
            <SideBarMobile {...sharedProps} />
            <SideBarDesktop {...sharedProps} />
        </>
    );
}
