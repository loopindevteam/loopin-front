"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Compass,
    CreditCard,
    Home,
    Ticket,
    User,
    type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useIsHydrated } from "@/hooks/useIsHydrated";

/** Mirrors mobile `CLIENTE_TAB_BAR_HEIGHT` (`loopin-front/mobile`). */
export const CLIENTE_TAB_BAR_HEIGHT_PX = 88;

/** Radius of the top notch around the central home FAB (mobile SVG uses r=42). */
const NOTCH_RADIUS = 40;

/** FAB diameter (size-16 = 64px). */
const FAB_SIZE_PX = 64;

/** How far the FAB center sits above the plate top (keeps it seated in the notch). */
const FAB_OVERHANG_PX = 20;

type TabItem = {
    href: string;
    label: string;
    icon: LucideIcon;
    central?: boolean;
};

const TAB_ITEMS: TabItem[] = [
    { href: "/explorar", label: "Explorar", icon: Compass },
    { href: "/cupones", label: "Cupones", icon: Ticket },
    { href: "/home", label: "Inicio", icon: Home, central: true },
    { href: "/perfil/credenciales", label: "Credenciales", icon: CreditCard },
    { href: "/perfil", label: "Perfil", icon: User },
];

function isTabActive(pathname: string, item: TabItem): boolean {
    if (item.href === "/perfil") {
        return (
            pathname === "/perfil" ||
            (pathname.startsWith("/perfil/") &&
                !pathname.startsWith("/perfil/credenciales"))
        );
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

/** White bar with a real circular bite at the top center (page shows through). */
function TabBarPlate({ width, height }: { width: number; height: number }) {
    // Fallback so the plate never disappears on first paint / before measure.
    const w = width > 0 ? width : typeof window !== "undefined" ? window.innerWidth : 390;
    const r = NOTCH_RADIUS;
    const cx = w / 2;
    const d = [
        `M0,0`,
        `H${cx - r}`,
        `A${r} ${r} 0 0 1 ${cx + r} 0`,
        `H${w}`,
        `V${height}`,
        `H0`,
        `Z`,
    ].join(" ");

    return (
        <svg
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0"
            width={w}
            height={height}
            viewBox={`0 0 ${w} ${height}`}
        >
            <path
                d={d}
                fill="var(--lp-color-surface, #FFFFFF)"
                style={{ filter: "drop-shadow(0 -4px 12px rgba(27,24,32,0.08))" }}
            />
            <path
                d={`M0,0 H${cx - r} A${r} ${r} 0 0 1 ${cx + r} 0 H${w}`}
                fill="none"
                stroke="var(--lp-color-border, #E5E1EB)"
                strokeWidth={1}
            />
        </svg>
    );
}

export default function MenuBottom() {
    const pathname = usePathname();
    const isHydrated = useIsHydrated();
    const navRef = useRef<HTMLElement>(null);
    const [barWidth, setBarWidth] = useState(0);

    useEffect(() => {
        const el = navRef.current;
        if (!el || typeof ResizeObserver === "undefined") return;

        const sync = () => setBarWidth(el.getBoundingClientRect().width);
        sync();
        const ro = new ResizeObserver(sync);
        ro.observe(el);
        return () => ro.disconnect();
    }, [isHydrated]);

    if (!isHydrated) return null;

    return (
        <nav
            ref={navRef}
            className="pointer-events-none fixed bottom-0 left-0 right-0 z-50 md:hidden"
            style={{
                height: `calc(${CLIENTE_TAB_BAR_HEIGHT_PX}px + env(safe-area-inset-bottom, 0px))`,
                paddingBottom: "env(safe-area-inset-bottom, 0px)",
            }}
            aria-label="Navegación principal"
        >
            <TabBarPlate width={barWidth} height={CLIENTE_TAB_BAR_HEIGHT_PX} />

            <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 bg-[var(--lp-color-surface,#FFFFFF)]"
                style={{ height: "env(safe-area-inset-bottom, 0px)" }}
            />

            <div className="pointer-events-auto relative z-10 flex h-[88px] w-full items-center px-1">
                {TAB_ITEMS.map((item) => {
                    const active = isTabActive(pathname, item);
                    const Icon = item.icon;

                    if (item.central) {
                        return (
                            <div
                                key={item.href}
                                className="relative z-10 flex flex-1 items-center justify-center self-stretch"
                            >
                                <Link
                                    href={item.href}
                                    aria-label={item.label}
                                    aria-current={active ? "page" : undefined}
                                    className="absolute left-1/2 flex items-center justify-center rounded-full bg-[var(--violet)] text-white shadow-[0_3px_12px_rgba(104,71,241,0.35)] transition-opacity active:opacity-90"
                                    style={{
                                        width: FAB_SIZE_PX,
                                        height: FAB_SIZE_PX,
                                        marginLeft: -(FAB_SIZE_PX / 2),
                                        // Seat FAB in the notch without CSS transform (avoids iOS compositing drift).
                                        top: -FAB_OVERHANG_PX,
                                    }}
                                >
                                    <Icon
                                        size={30}
                                        strokeWidth={active ? 2.4 : 2}
                                        className="shrink-0"
                                    />
                                </Link>
                            </div>
                        );
                    }

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-label={item.label}
                            aria-current={active ? "page" : undefined}
                            className="flex flex-1 flex-col items-center justify-center pb-3 pt-1 transition-opacity active:opacity-70"
                        >
                            <Icon
                                size={26}
                                strokeWidth={active ? 2.35 : 1.85}
                                className={
                                    active
                                        ? "text-[var(--violet)]"
                                        : "text-[var(--lp-color-text-muted,#726B7A)]"
                                }
                            />
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
