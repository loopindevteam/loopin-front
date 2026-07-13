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

interface RestaurantInfo {
    name: string;
    logo?: string;
    address: string;
}

interface SideBarEncargadoHeaderProps {
    isExpanded: boolean;
    toggleSidebar: () => void;
    managerName: string;
    restaurant: RestaurantInfo;
    restaurantInitial: string;
    planName: string;
    showConfigure?: boolean;
    onConfigure: () => void;
    onLogout: () => void;
}

export default function SideBarEncargadoHeader({
    isExpanded,
    toggleSidebar,
    managerName,
    restaurant,
    restaurantInitial,
    planName,
    showConfigure = true,
    onConfigure,
    onLogout,
}: SideBarEncargadoHeaderProps) {
    return (
        <div
            className={`${isExpanded ? "p-6" : "p-3"} border-b border-white/20`}
        >
            {isExpanded ? (
                <>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-2xl shadow-md backdrop-blur-sm flex-shrink-0 overflow-hidden">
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
                        <div className="flex-1 min-w-0">
                            <p className="text-white/80 text-sm">Panel de</p>
                            <h2 className="text-white text-xl font-bold truncate">
                                {restaurant.name}
                            </h2>
                            <p className="text-sm text-white/60 truncate">{planName}</p>
                        </div>
                        <button
                            type="button"
                            onClick={toggleSidebar}
                            className="hidden shrink-0 rounded-lg p-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white md:block"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </button>
                    </div>
                    <div className="space-y-3">
                        <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm border border-white/10">
                            <div className="flex items-center space-x-2 text-sm text-white/80 mb-2">
                                <MapPin className="w-4 h-4" />
                                <span className="truncate">
                                    {restaurant.address}
                                </span>
                            </div>
                            <div className="text-xs text-white/60">
                                Encargado:{" "}
                                <span className="font-medium text-white">
                                    {managerName}
                                </span>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            {showConfigure ? (
                                <button
                                    type="button"
                                    className="flex items-center gap-2 px-3 py-2 bg-white/10 rounded-lg text-white text-sm hover:bg-white/20 transition-all duration-200 backdrop-blur-sm border border-white/10"
                                    onClick={onConfigure}
                                >
                                    <Settings size={16} />
                                    Configurar
                                </button>
                            ) : null}
                            <button
                                type="button"
                                className="flex items-center gap-2 px-3 py-2 bg-red-500/20 rounded-lg text-white text-sm hover:bg-red-500/30 transition-all duration-200 backdrop-blur-sm border border-red-300/20"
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
                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-lg shadow-md backdrop-blur-sm overflow-hidden">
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
                    <button
                        type="button"
                        onClick={toggleSidebar}
                        className="hidden md:flex p-2 rounded-lg text-white/80 hover:bg-white/10 hover:text-white transition-colors w-10 h-10 items-center justify-center"
                    >
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            )}
        </div>
    );
}
