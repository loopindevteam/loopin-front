import type { ReactNode } from "react";

export interface EncargadoMenuItem {
    id: string;
    label: string;
    icon: ReactNode;
    description?: string;
    badge?: number;
    badgeColor?: string;
}
