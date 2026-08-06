"use client";

import {
    Settings,
    LogOut,
    ChevronLeft,
    ChevronRight,
    MapPin,
} from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";
import { IMAGE_SIZES } from "@/lib/next-image/imageSizes";
import {
    SIDEBAR_PUBLICATION_CHIP,
    type CommercePublicationState,
} from "@/lib/business/accountStatus";
import { StatusBadge, type StatusBadgeTone } from "@/components/ui/StatusBadge";
import { panelGlassBtnClass } from "@/lib/ui/panelChrome";

interface RestaurantInfo {
    name: string;
    logo?: string;
    address: string;
}

const PUBLICATION_BADGE_TONE: Record<
    Exclude<CommercePublicationState, "unknown">,
    StatusBadgeTone
> = {
    published: "onBrandSuccess",
    under_review: "onBrandInfo",
    rejected: "onBrandDanger",
    not_published: "onBrandWarning",
};

interface SideBarEncargadoHeaderProps {
    isExpanded: boolean;
    toggleSidebar: () => void;
    managerName: string;
    managerRoleLabel?: string;
    restaurant: RestaurantInfo;
    restaurantInitial: string;
    planName: string;
    publicationState?: CommercePublicationState;
    showConfigure?: boolean;
    onConfigure: () => void;
    onLogout: () => void;
}

export default function SideBarEncargadoHeader({
    isExpanded,
    toggleSidebar,
    managerName,
    managerRoleLabel = "Encargado",
    restaurant,
    restaurantInitial,
    planName,
    publicationState = "unknown",
    showConfigure = true,
    onConfigure,
    onLogout,
}: SideBarEncargadoHeaderProps) {
    const chipLabel = SIDEBAR_PUBLICATION_CHIP[publicationState];

    return (
        <div
            className={`${isExpanded ? "p-6" : "p-3"} border-b border-white/20`}
        >
            {isExpanded ? (
                <>
                    <div className="mb-4 flex items-center gap-3">
                        <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-full bg-white text-2xl shadow-md backdrop-blur-sm">
                            {restaurant.logo && (
                                <SafeImage
                                    src={restaurant.logo}
                                    alt={restaurant.name}
                                    width={64}
                                    height={64}
                                    sizes={IMAGE_SIZES.sidebarAvatar}
                                    fallbackText={restaurantInitial}
                                />
                            )}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-sm text-white/80">Panel de</p>
                            <h2 className="truncate text-xl font-bold text-white">
                                {restaurant.name}
                            </h2>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                                <p className="truncate text-sm text-white/60">
                                    {planName}
                                </p>
                                {chipLabel && publicationState !== "unknown" ? (
                                    <StatusBadge
                                        tone={PUBLICATION_BADGE_TONE[publicationState]}
                                    >
                                        {chipLabel}
                                    </StatusBadge>
                                ) : null}
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={toggleSidebar}
                            className="hidden shrink-0 rounded-[var(--lp-radius-md)] p-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white md:block"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </button>
                    </div>
                    <div className="space-y-3">
                        <div className="rounded-[var(--lp-radius-md)] border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
                            <div className="mb-2 flex items-center space-x-2 text-sm text-white/80">
                                <MapPin className="h-4 w-4" />
                                <span className="truncate">{restaurant.address}</span>
                            </div>
                            <div className="text-xs text-white/60">
                                {managerRoleLabel}:{" "}
                                <span className="font-medium text-white">
                                    {managerName}
                                </span>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            {showConfigure ? (
                                <button
                                    type="button"
                                    className={`flex-1 ${panelGlassBtnClass("default")}`}
                                    onClick={onConfigure}
                                >
                                    <Settings size={16} />
                                    Configurar
                                </button>
                            ) : null}
                            <button
                                type="button"
                                className={`flex-1 ${panelGlassBtnClass("danger")}`}
                                onClick={onLogout}
                            >
                                <LogOut size={16} />
                                Salir
                            </button>
                        </div>
                    </div>
                </>
            ) : (
                <div className="flex flex-col items-center space-y-3">
                    <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-white text-lg shadow-md backdrop-blur-sm">
                        {restaurant.logo && (
                            <SafeImage
                                src={restaurant.logo}
                                alt={restaurant.name}
                                width={64}
                                height={64}
                                sizes={IMAGE_SIZES.sidebarAvatar}
                                fallbackText={restaurantInitial}
                            />
                        )}
                        {publicationState === "not_published" ||
                        publicationState === "rejected" ? (
                            <span
                                className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--lp-brand-700)] bg-[var(--lp-color-warning)]"
                                title={chipLabel ?? undefined}
                                aria-label={chipLabel ?? undefined}
                            />
                        ) : publicationState === "under_review" ? (
                            <span
                                className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--lp-brand-700)] bg-[var(--lp-color-info)]"
                                title={chipLabel ?? undefined}
                                aria-label={chipLabel ?? undefined}
                            />
                        ) : null}
                    </div>
                    <button
                        type="button"
                        onClick={toggleSidebar}
                        className="hidden h-10 w-10 items-center justify-center rounded-[var(--lp-radius-md)] p-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white md:flex"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </button>
                </div>
            )}
        </div>
    );
}
