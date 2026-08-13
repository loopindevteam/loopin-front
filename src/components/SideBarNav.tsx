"use client";

import Link from "next/link";
import { m } from "framer-motion";
import type { SideBarNavItem } from "@/components/sideBarTypes";

interface SideBarNavProps {
    navItems: SideBarNavItem[];
    pathname: string;
    /** Query string actual (sin `?`), para hrefs con params como /explorar?mine=1 */
    search?: string;
    isExpanded: boolean;
    activeLayoutId: string;
    onLinkClick?: () => void;
}

function isNavItemActive(pathname: string, search: string, href: string): boolean {
    const [itemPath, itemQuery = ""] = href.split("?");
    const urlParams = new URLSearchParams(search);
    const itemParams = new URLSearchParams(itemQuery);

    if (itemPath === "/perfil") {
        if (pathname === "/perfil") return itemQuery === "";
        if (
            pathname.startsWith("/perfil/") &&
            !pathname.startsWith("/perfil/credenciales")
        ) {
            return itemQuery === "";
        }
        return false;
    }

    const pathMatches =
        pathname === itemPath ||
        (itemPath !== "/" && pathname.startsWith(`${itemPath}/`));

    if (!pathMatches) return false;

    // Hrefs con query (ej. mine=1): todos los params deben coincidir.
    if (itemQuery) {
        for (const [key, value] of itemParams.entries()) {
            if (urlParams.get(key) !== value) return false;
        }
        return true;
    }

    // Hrefs sin query en la misma path: no activos si la URL trae params
    // "reservados" de otro ítem (mine en explorar).
    if (itemPath === "/explorar" && urlParams.get("mine") === "1") {
        return false;
    }

    return true;
}

export default function SideBarNav({
    navItems,
    pathname,
    search = "",
    isExpanded,
    activeLayoutId,
    onLinkClick,
}: SideBarNavProps) {
    return (
        <nav className={`flex-1 ${isExpanded ? "p-6" : "p-3"}`}>
            {isExpanded && (
                <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-white/70">
                    Navegación
                </h2>
            )}
            <ul className="space-y-2">
                {navItems.map((item) => {
                    const isActive = isNavItemActive(pathname, search, item.href);
                    return (
                        <li key={item.href}>
                            <Link
                                href={item.href}
                                onClick={onLinkClick}
                                className={`group relative flex items-center rounded-xl py-3 transition-all duration-200 ${
                                    isExpanded ? "gap-3 px-4" : "justify-center px-2"
                                } ${
                                    isActive
                                        ? "bg-white text-[var(--violet)] shadow-lg"
                                        : "text-white/80 hover:bg-white/10 hover:text-white"
                                }`}
                                title={!isExpanded ? item.label : undefined}
                            >
                                <span
                                    className={`transition-all duration-200 ${
                                        isActive ? "scale-110" : "group-hover:scale-105"
                                    }`}
                                >
                                    {item.icon}
                                </span>
                                {isExpanded && (
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-medium">{item.label}</span>
                                            {item.badge != null && item.badge > 0 ? (
                                                <span
                                                    className={`rounded-full px-2 py-0.5 text-xs ${
                                                        item.badgeColor ?? "bg-[var(--violet)]"
                                                    } ${isActive ? "text-white" : "text-white"}`}
                                                >
                                                    {item.badge}
                                                </span>
                                            ) : null}
                                        </div>
                                        {item.description ? (
                                            <p
                                                className={`text-xs ${
                                                    isActive
                                                        ? "text-[var(--violet)]/70"
                                                        : "text-white/60"
                                                }`}
                                            >
                                                {item.description}
                                            </p>
                                        ) : null}
                                    </div>
                                )}
                                {isActive && (
                                    <m.div
                                        layoutId={activeLayoutId}
                                        className="absolute inset-0 -z-10 rounded-xl bg-white"
                                        transition={{ type: "spring", stiffness: 350, damping: 30 }}
                                    />
                                )}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
