"use client";

import dynamic from "next/dynamic";
import { useUserSidebar } from "@/context/UserSideBarContext";

const Sidebar = dynamic(() => import("@/components/SideBar"), {
    loading: () => (
        <aside
            className="h-screen w-20 shrink-0 animate-pulse bg-gray-100"
            aria-hidden
        />
    ),
});

const MenuBottom = dynamic(() => import("@/components/MenuBottom"), {
    loading: () => <div className="fixed bottom-0 left-0 right-0 h-16 bg-gray-50" aria-hidden />,
    ssr: false,
});

function LayoutContent({ children }: { children: React.ReactNode }) {
    const { isExpanded } = useUserSidebar();

    return (
        <div className="min-h-screen bg-white">
            <div className="hidden md:flex h-screen">
                <Sidebar />

                <main
                    className={`${isExpanded ? "ml-80" : "ml-20"} flex-1 bg-gray-50/50 transition-all duration-300 ${isExpanded ? "w-[calc(100vw-320px)]" : "w-[calc(100vw-80px)]"}`}
                >
                    <div className="w-full px-8 py-8">{children}</div>
                </main>
            </div>

            <div className="md:hidden min-h-screen bg-white">
                {children}
                <MenuBottom />
            </div>
        </div>
    );
}

export default LayoutContent;
