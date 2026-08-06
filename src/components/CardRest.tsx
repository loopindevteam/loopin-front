"use client";
import { memo } from "react";
import Link from "next/link";
import Icon from "./ui/Icon";
import { Sucursal } from "@/types/sucursal";
import { useModalStore } from "@/stores/useModalStore";
import { useRestaurantStore } from "@/stores/useRestaurantStore";
import { createRestaurantUrl, getCleanUrl } from "@/data/utils";
import { SafeImage } from "./ui/SafeImage";
import { IMAGE_SIZES } from "@/lib/next-image/imageSizes";
import { getImageSiglas, isValidImageUrl } from "@/utils/imageUrl";

interface CardRestProps {
    restaurant: Sucursal;
    selected: boolean;
}

function CardRestInner({ restaurant, selected }: CardRestProps) {
    const { suc_id, suc_nom, suc_url_foto, neg_id } = restaurant;
    const typeModal = !selected ? "addRest" : "confirmDelete";
    const openModal = useModalStore((state) => state.openModal);
    const setIdRestaurantSelected = useRestaurantStore(
        (state) => state.setIdRestaurantSelected
    );
    const logoUrl = getCleanUrl(suc_url_foto);
    const hasLogo = isValidImageUrl(logoUrl);

    const handleIconClick = () => {
        if (typeModal === "confirmDelete") return;
        setIdRestaurantSelected(suc_id, neg_id);
        openModal(typeModal);
    };

    return (
        <div className="flex w-full items-center justify-between gap-3 rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] px-4 py-4 transition-all duration-300 ease-in-out hover:scale-[1.02] hover:border-[var(--lp-color-border-strong)] hover:shadow-sm md:gap-4 md:px-5 md:py-5 md:hover:scale-105">
            <Link
                href={createRestaurantUrl(suc_nom)}
                className="flex min-w-0 flex-1 items-center gap-3 md:gap-4"
            >
                <div className="flex h-[4.25rem] w-[5.25rem] shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--lp-color-border)] bg-white p-1.5 shadow-sm sm:h-[4.5rem] sm:w-24 sm:p-2 md:h-20 md:w-[120px] md:p-2">
                    {hasLogo ? (
                        <SafeImage
                            src={logoUrl}
                            alt={suc_nom}
                            className="size-full object-contain"
                            width={120}
                            height={80}
                            sizes={IMAGE_SIZES.restaurantLogo}
                            fallbackText={suc_nom}
                        />
                    ) : (
                        <span className="text-base font-bold tracking-wide text-[var(--lp-color-action-primary)] md:text-lg">
                            {getImageSiglas(suc_nom, "◆", 2)}
                        </span>
                    )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col items-start justify-center text-[var(--black)]">
                    <h4 className="line-clamp-2 w-full break-words text-base font-semibold leading-snug md:text-lg">
                        {suc_nom}
                    </h4>
                </div>
            </Link>

            <div className="shrink-0">
                <Icon
                    name={selected ? "check" : "plus"}
                    iconColor={selected ? "var(--success)" : "white"}
                    backgroundColor={
                        selected
                            ? "var(--success-100)"
                            : "var(--lp-color-action-primary)"
                    }
                    onClick={handleIconClick}
                />
            </div>
        </div>
    );
}

const CardRest = memo(CardRestInner);
CardRest.displayName = "CardRest";

export default CardRest;
