"use client";

import { Gift, ShoppingBag } from "lucide-react";
import { GlassmorphismButton } from "@/components/ui/buttons/ButtonGlass";
import { PANEL_CONTROL_RADIUS, PANEL_GLASS_TONE } from "@/lib/ui/panelChrome";

interface SideBarEncargadoQuickActionsProps {
    isExpanded: boolean;
    onNewVenta: () => void;
    onNewCanje: () => void;
}

const COLLAPSED_BTN = `flex h-10 w-10 items-center justify-center ${PANEL_CONTROL_RADIUS} border backdrop-blur-sm transition-all duration-200 hover:scale-105 ${PANEL_GLASS_TONE.default}`;

export default function SideBarEncargadoQuickActions({
    isExpanded,
    onNewVenta,
    onNewCanje,
}: SideBarEncargadoQuickActionsProps) {
    if (isExpanded) {
        return (
            <div className="border-b border-white/20 p-6">
                <div className="grid grid-cols-2 gap-3">
                    <GlassmorphismButton
                        label="Venta"
                        variant="info"
                        size="sm"
                        icon={<ShoppingBag size={18} />}
                        onClick={onNewVenta}
                    />
                    <GlassmorphismButton
                        label="Canje"
                        variant="warning"
                        size="sm"
                        icon={<Gift size={18} />}
                        onClick={onNewCanje}
                    />
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center gap-2 border-b border-white/20 py-3">
            <button
                type="button"
                title="Nueva venta"
                aria-label="Nueva venta"
                onClick={onNewVenta}
                className={COLLAPSED_BTN}
            >
                <ShoppingBag size={20} />
            </button>
            <button
                type="button"
                title="Nuevo canje"
                aria-label="Nuevo canje"
                onClick={onNewCanje}
                className={COLLAPSED_BTN}
            >
                <Gift size={20} />
            </button>
        </div>
    );
}
