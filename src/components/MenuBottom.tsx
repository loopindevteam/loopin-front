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
import { useIsHydrated } from "@/hooks/useIsHydrated";

/** Compact floating pill height (web tab bar, not native FAB). */
export const CLIENTE_TAB_BAR_HEIGHT_PX = 56;

type TabItem = {
    href: string;
    label: string;
    icon: LucideIcon;
};

const TAB_ITEMS: TabItem[] = [
    { href: "/explorar", label: "Explorar", icon: Compass },
    { href: "/cupones", label: "Cupones", icon: Ticket },
    { href: "/home", label: "Inicio", icon: Home },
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
    if (item.href === "/home") {
        return pathname === "/home" || pathname.startsWith("/home/");
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export default function MenuBottom() {
    const pathname = usePathname();
    const isHydrated = useIsHydrated();

    if (!isHydrated) return null;

    return (
        <nav
            className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] md:hidden"
            aria-label="Navegación principal"
        >
            <div
                className="pointer-events-auto mx-auto flex h-14 max-w-lg items-center rounded-full border border-[var(--lp-color-border,#E5E1EB)] bg-[var(--lp-color-surface,#FFFFFF)] px-1.5 shadow-[0_8px_28px_rgba(17,13,40,0.14)]"
                style={{ height: CLIENTE_TAB_BAR_HEIGHT_PX }}
            >
                {TAB_ITEMS.map((item) => {
                    const active = isTabActive(pathname, item);
                    const Icon = item.icon;
                    const isHome = item.href === "/home";

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-label={item.label}
                            aria-current={active ? "page" : undefined}
                            className={`flex flex-1 items-center justify-center rounded-full py-1.5 transition-colors active:opacity-80 ${
                                active && isHome
                                    ? "text-white"
                                    : active
                                      ? "text-[var(--lp-color-action-primary)]"
                                      : "text-[var(--lp-color-text-muted,#726B7A)]"
                            }`}
                        >
                            <span
                                className={`inline-flex size-9 items-center justify-center rounded-full ${
                                    active && isHome
                                        ? "bg-[var(--lp-color-action-primary)] shadow-[0_2px_10px_rgba(104,71,241,0.35)]"
                                        : active
                                          ? "bg-[var(--lp-color-action-primary)]/10"
                                          : ""
                                }`}
                            >
                                <Icon
                                    size={22}
                                    strokeWidth={active ? 2.35 : 1.85}
                                    className="shrink-0"
                                />
                            </span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
