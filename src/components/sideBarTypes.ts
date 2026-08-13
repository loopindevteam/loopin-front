import type { ReactNode } from "react";

export interface SideBarNavItem {
    href: string;
    icon: ReactNode;
    label: string;
    description: string;
    badge?: number;
    badgeColor?: string;
}
