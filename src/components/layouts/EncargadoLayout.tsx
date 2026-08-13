"use client";

import { useSidebar } from "@/context/SideBarContext";
import { PageReveal } from "@/components/ui/PageReveal";

export const PANEL_LAYOUT_MAIN_CLASS =
    "flex min-h-dvh w-full min-w-0 flex-col bg-[var(--lp-color-canvas)] transition-[padding-left] duration-300";

export const PANEL_LAYOUT_CONTENT_CLASS =
    "flex min-h-0 w-full min-w-0 flex-1 flex-col px-[var(--encargado-gutter)] pb-[var(--encargado-gutter)]";

export default function EncargadoLayout({ children }: { children: React.ReactNode }) {
    const { isExpanded } = useSidebar();

    return (
        <main
            className={`${PANEL_LAYOUT_MAIN_CLASS} pt-[calc(var(--account-status-h,0px)+var(--plan-banner-h,0px)+var(--encargado-mobile-nav-h,0px)+var(--encargado-gutter,1rem))] ${isExpanded ? "md:pl-80" : "md:pl-20"}`}
        >
            <PageReveal className={PANEL_LAYOUT_CONTENT_CLASS}>{children}</PageReveal>
        </main>
    );
}
