"use client";

import { Plus } from "lucide-react";
import MenuItem from "@/components/MenItem";
import { GlassmorphismButton } from "@/components/ui/buttons/ButtonGlass";
import type { EncargadoMenuItem } from "@/types/menu";

interface SideBarEncargadoNavProps {
    isExpanded: boolean;
    menuItems: EncargadoMenuItem[];
    activeItem: string;
    onNavigate: (id: string) => void;
    onNewVenta: () => void;
    onNewCanje: () => void;
}

export default function SideBarEncargadoNav({
    isExpanded,
    menuItems,
    activeItem,
    onNavigate,
    onNewVenta,
    onNewCanje,
}: SideBarEncargadoNavProps) {
    return (
        <>
            {isExpanded && (
                <div className="p-6 border-b border-white/20">
                    <div className="grid grid-cols-2 gap-3">
                        <GlassmorphismButton
                            label="Venta"
                            variant="info"
                            icon={<Plus size={18} strokeWidth={2.5} />}
                            onClick={onNewVenta}
                        />
                        <GlassmorphismButton
                            label="Canje"
                            variant="warning"
                            icon={<Plus size={18} strokeWidth={2.5} />}
                            onClick={onNewCanje}
                        />
                    </div>
                </div>
            )}

            <nav className={`flex-1 ${isExpanded ? "p-6" : "p-3"}`}>
                {isExpanded && (
                    <h2 className="text-white/70 text-xs uppercase tracking-wider font-semibold mb-4">
                        Panel de control
                    </h2>
                )}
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
        </>
    );
}
