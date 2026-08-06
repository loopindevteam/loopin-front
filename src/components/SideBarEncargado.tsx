"use client";

import { useEffect } from "react";
import { useSidebar } from "@/context/SideBarContext";
import { useEncargadoNavContext } from "@/components/layouts/encargado/EncargadoNavProvider";
import SideBarEncargadoHeader from "@/components/SideBarEncargadoHeader";
import SideBarEncargadoNav from "@/components/SideBarEncargadoNav";
import SideBarEncargadoQuickActions from "@/components/SideBarEncargadoQuickActions";

const ManagerSidebar = () => {
    const { isExpanded, toggleSidebar, setIsExpanded } = useSidebar();
    const {
        menuItems,
        activeItem,
        managerName,
        managerRoleLabel,
        restaurant,
        restaurantInitial,
        planName,
        publicationState,
        navigate,
        goToConfig,
        goToNewVenta,
        goToNewCanje,
        handleLogout,
        showConfigure,
    } = useEncargadoNavContext();

    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 768) {
                setIsExpanded(false);
            }
        };

        handleResize();

        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, [setIsExpanded]);

    return (
        <aside
            className={`${
                isExpanded ? "w-80" : "w-20"
            } fixed top-0 left-0 z-9901 hidden h-screen flex-col overflow-y-auto border-r border-white/15 shadow-[var(--lp-shadow-md)] transition-all duration-300 md:flex`}
            style={{ background: "var(--lp-gradient-brand)" }}
        >
            <SideBarEncargadoHeader
                isExpanded={isExpanded}
                toggleSidebar={toggleSidebar}
                managerName={managerName}
                managerRoleLabel={managerRoleLabel}
                restaurant={restaurant}
                restaurantInitial={restaurantInitial}
                planName={planName}
                publicationState={publicationState}
                showConfigure={showConfigure}
                onConfigure={goToConfig}
                onLogout={handleLogout}
            />

            <SideBarEncargadoQuickActions
                isExpanded={isExpanded}
                onNewVenta={goToNewVenta}
                onNewCanje={goToNewCanje}
            />

            <SideBarEncargadoNav
                isExpanded={isExpanded}
                menuItems={menuItems}
                activeItem={activeItem}
                onNavigate={navigate}
            />
        </aside>
    );
};

export default ManagerSidebar;
