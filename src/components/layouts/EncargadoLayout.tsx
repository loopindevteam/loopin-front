"use client";

import { useSidebar } from "@/context/SideBarContext";

export default function EncargadoLayout({ children }: { children: React.ReactNode }) {
    const { isExpanded } = useSidebar();

    return (
        <main
            className={`flex min-h-dvh w-full min-w-0 flex-col overflow-x-hidden bg-[var(--violet-50)] pt-[calc(var(--account-status-h,0px)+var(--plan-banner-h,0px)+var(--encargado-mobile-nav-h,0px)+var(--encargado-gutter,1rem))] transition-[padding-left] duration-300 ${isExpanded ? "md:pl-80" : "md:pl-20"}`}
        >
            <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col px-[var(--encargado-gutter)] pb-[var(--encargado-gutter)]">
                {children}
            </div>
        </main>
    );
}
