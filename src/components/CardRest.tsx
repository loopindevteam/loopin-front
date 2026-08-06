"use client";
import { memo } from "react";
import Link from "next/link";
import Icon from "./ui/Icon";
import { Sucursal } from "@/types/sucursal";
import { useModalStore } from "@/stores/useModalStore";
import { useRestaurantStore } from "@/stores/useRestaurantStore";
import { createRestaurantUrl } from "@/data/utils";
import { SafeImage } from "./ui/SafeImage";
import { IMAGE_SIZES } from "@/lib/next-image/imageSizes";

interface CardRestProps {
    restaurant: Sucursal;
    selected: boolean;
}

function CardRestInner({ restaurant, selected }: CardRestProps) {
    const { suc_id, suc_nom, suc_url_foto, neg_id } = restaurant;
    const typeModal = !selected ? "addRest" : "confirmDelete";
    const openModal = useModalStore((state) => state.openModal);
    const setIdRestaurantSelected = useRestaurantStore((state) => state.setIdRestaurantSelected);

    const handleIconClick = () => {
        if (typeModal === "confirmDelete") return;
        setIdRestaurantSelected(suc_id, neg_id);
        openModal(typeModal);
    };

    return (
        <div className="flex items-center gap-3 md:gap-4 justify-between bg-[var(--lp-color-surface)] border border-[var(--lp-color-border)] rounded-[var(--lp-radius-lg)] px-4 py-4 md:px-5 md:py-5 w-full hover:scale-[1.02] md:hover:scale-105 transition-all duration-300 ease-in-out hover:border-[var(--lp-color-border-strong)] hover:shadow-sm">
            <Link
                href={createRestaurantUrl(suc_nom)}
                className="flex items-center gap-3 md:gap-4 flex-1 min-w-0"
            >
                <SafeImage
                    src={suc_url_foto}
                    alt={suc_nom}
                    className="h-[4.25rem] w-[5.25rem] shrink-0 rounded-lg border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] object-contain p-1.5 shadow-sm sm:h-[4.5rem] sm:w-24 sm:p-2 md:h-20 md:w-[120px] md:p-2"
                    width={120}
                    height={80}
                    sizes={IMAGE_SIZES.restaurantLogo}
                    fallbackText={suc_nom}
                />
                <div className="flex flex-col items-start justify-center text-[var(--black)] min-w-0 flex-1">
                    <h4 className="font-semibold text-base md:text-lg leading-snug line-clamp-2 break-words w-full">{suc_nom}</h4>
                    {/* <p className="text-sm text-gray-600 truncate w-full">{category}</p> */}
                </div>
            </Link>

            <div className="shrink-0">
                <Icon
                    name={selected ? "check" : "plus"}
                    iconColor={selected ? "var(--success)" : "white"}
                    backgroundColor={selected ? "var(--success-100)" : "var(--violet)"}
                    onClick={handleIconClick}
                />
            </div>
        </div>
    );
}

const CardRest = memo(CardRestInner);
CardRest.displayName = "CardRest";

export default CardRest;