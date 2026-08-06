"use client";

import Link from "next/link";
import { m } from "framer-motion";
import type { SideBarNavItem } from "@/components/sideBarTypes";

interface SideBarNavProps {
    navItems: SideBarNavItem[];
    pathname: string;
    isExpanded: boolean;
    activeLayoutId: string;
    onLinkClick?: () => void;
}

export default function SideBarNav({
    navItems,
    pathname,
    isExpanded,
    activeLayoutId,
    onLinkClick,
}: SideBarNavProps) {
    return (
        <nav className={`flex-1 ${isExpanded ? "p-6" : "p-3"}`}>
            {isExpanded && (
                <h2 className="text-white/70 text-xs uppercase tracking-wider font-semibold mb-4">
                    Navegación
                </h2>
            )}
            <ul className="space-y-2">
                {navItems.map((item) => {
                    const isActive =
                        pathname === item.href ||
                        (item.href !== "/perfil" &&
                            pathname.startsWith(`${item.href}/`)) ||
                        (item.href === "/perfil" &&
                            pathname.startsWith("/perfil/") &&
                            !pathname.startsWith("/perfil/credenciales"));
                    return (
                        <li key={item.href}>
                            <Link
                                href={item.href}
                                onClick={onLinkClick}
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

                                        {item.badge && item.badge > 0 && (
                                            <span
                                                className={`px-2 py-1 text-xs font-semibold rounded-full ${item.badgeColor || "bg-white/20"
                                                    } ${isActive ? "text-white" : "text-white"}`}
                                            >
                                                {item.badge}
                                            </span>
                                        )}

                                        {isActive && (
                                            <m.div
                                                className="ml-2 w-2 h-2 bg-[var(--violet)] rounded-full"
                                                layoutId={activeLayoutId}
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
        </nav>
    );
}
