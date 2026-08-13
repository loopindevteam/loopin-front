"use client";

import { Ticket } from "lucide-react";
import Section from "@/components/Section";
import { useModalStore } from "@/stores/useModalStore";
import { panelToolbarBtnClass } from "@/lib/ui/panelChrome";
import { cn } from "@/utils/utils";

export default function TengoCodigoPuntosSection() {
    const openModal = useModalStore((state) => state.openModal);

    return (
        <div className="md:hidden">
            <Section>
                <button
                    type="button"
                    onClick={() => openModal("cupon-puntos")}
                    className={cn(panelToolbarBtnClass("primary"), "w-full min-h-11 gap-1.5")}
                >
                    <Ticket className="size-4 shrink-0" />
                    Tengo un código de puntos!
                </button>
            </Section>
        </div>
    );
}
