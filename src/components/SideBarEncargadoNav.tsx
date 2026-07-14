"use client";

import MenuItem from "@/components/MenItem";
import type { EncargadoMenuItem } from "@/types/menu";

interface SideBarEncargadoNavProps {
    isExpanded: boolean;
    menuItems: EncargadoMenuItem[];
    activeItem: string;
    onNavigate: (id: string) => void;
}

export default function SideBarEncargadoNav({
    isExpanded,
    menuItems,
    activeItem,
    onNavigate,
}: SideBarEncargadoNavProps) {
    return (
        <nav className={`flex-1 ${isExpanded ? "p-6" : "p-3"}`}>
            <ul className="space-y-2">
                {menuItems.map((item) => (
                    <li key={item.id}>
                        <MenuItem
                            item={item}
                            isActive={activeItem === item.id}
                            onClick={onNavigate}
                            isExpanded={isExpanded}
                        />
                    </li>
                ))}
            </ul>
        </nav>
    );
}
