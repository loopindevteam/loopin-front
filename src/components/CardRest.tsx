"use client";
import { memo } from "react";
import Link from "next/link";
import Icon from "./ui/Icon";
import { Sucursal } from "@/types/sucursal";
import { useModalStore } from "@/stores/useModalStore";
import { useRestaurantStore } from "@/stores/useRestaurantStore";
import { createRestaurantUrl } from "@/data/utils";
import { CommerceLogo } from "./ui/CommerceLogo";
import { IMAGE_SIZES } from "@/lib/next-image/imageSizes";

interface CardRestProps {
    restaurant: Sucursal;
    selected: boolean;
}

function CardRestInner({ restaurant, selected }: CardRestProps) {
    const { suc_id, suc_nom, suc_url_foto, neg_id } = restaurant;
    const openModal = useModalStore((state) => state.openModal);
    const setIdRestaurantSelected = useRestaurantStore(
        (state) => state.setIdRestaurantSelected
    );

    /** Solo adhesión: no hay endpoint de cliente para darse de baja. */
    const handleAdherirme = () => {
        if (selected) return;
        setIdRestaurantSelected(suc_id, neg_id, suc_nom);
        openModal("addRest");
    };

    return (
        <div className="flex w-full items-center justify-between gap-3 rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] px-4 py-4 transition-all duration-300 ease-in-out hover:scale-[1.02] hover:border-[var(--lp-color-border-strong)] hover:shadow-sm md:gap-4 md:px-5 md:py-5 md:hover:scale-105">
            <Link
                href={createRestaurantUrl(suc_nom)}
                className="flex min-w-0 flex-1 items-center gap-3 md:gap-4"
            >
                <CommerceLogo
                    src={suc_url_foto}
                    name={suc_nom}
                    shape="rounded"
                    size={{ width: 96, height: 72 }}
                    className="shadow-sm"
                    sizes={IMAGE_SIZES.restaurantLogo}
                />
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
                    ariaLabel={selected ? "Adherido" : "Quiero adherirme"}
                    onClick={selected ? undefined : handleAdherirme}
                />
            </div>
        </div>
    );
}

const CardRest = memo(CardRestInner);
CardRest.displayName = "CardRest";

export default CardRest;
