"use client";

import { Gift, ShoppingBag } from "lucide-react";
import { GlassmorphismButton } from "@/components/ui/buttons/ButtonGlass";

interface SideBarEncargadoQuickActionsProps {
    isExpanded: boolean;
    onNewVenta: () => void;
    onNewCanje: () => void;
}

const COLLAPSED_BTN =
    "flex h-10 w-10 items-center justify-center rounded-lg border backdrop-blur-sm transition-all duration-200 hover:scale-105";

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
                className={`${COLLAPSED_BTN} border-blue-300/20 bg-blue-500/20 text-blue-100 hover:bg-blue-500/30`}
            >
                <ShoppingBag size={20} />
            </button>
            <button
                type="button"
                title="Nuevo canje"
                aria-label="Nuevo canje"
                onClick={onNewCanje}
                className={`${COLLAPSED_BTN} border-orange-300/20 bg-orange-500/20 text-orange-100 hover:bg-orange-500/30`}
            >
                <Gift size={20} />
            </button>
        </div>
    );
}
