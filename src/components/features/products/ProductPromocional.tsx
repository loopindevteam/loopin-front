import { CodigoPromocional } from "@/types/codigos";
import Button from "@/components/ui/buttons/Button";
import { useModalStore } from "@/stores/useModalStore";
import { useCodigoPromocionalStore } from "@/stores/useCodigoPromocionalState";
import Image from "next/image";
import { IMAGE_SIZES } from "@/lib/next-image/imageSizes";
import { useState } from "react";
import { isValidImageSrc } from "@/utils/imageUrl";
import { PromoOfferRibbon } from "./PromoOfferRibbon";

const PROMO_DISCOUNT_BADGE_CLASS =
    "max-w-[min(100%,8rem)] rounded-md px-2 py-1 text-[10px] sm:text-xs font-extrabold leading-none shadow-md ring-1 ring-white/40 bg-gradient-to-br from-[var(--rose)] to-[var(--rose-400)] text-white";

export function ProductPromocional({ codigoPromocional }: { codigoPromocional: CodigoPromocional }) {
    const { pro_nom, pro_url_foto, suc_nom, cod_prom_desc } = codigoPromocional;
    const [imageError, setImageError] = useState(false);
    const [imageSrc, setImageSrc] = useState<string | null>(null);

    const openModal = useModalStore((state) => state.openModal);
    const setCodigoPromocional = useCodigoPromocionalStore((state) => state.setCodigoPromocional);

    const discountLabel =
        cod_prom_desc != null && String(cod_prom_desc).trim() !== ""
            ? String(cod_prom_desc).trim()
            : null;

    const handleVerDetalles = () => {
        setCodigoPromocional(codigoPromocional);
        openModal("codigoPromocional");
    };

    const getImageSrc = (): string => {
        if (imageError && imageSrc) return imageSrc;
        if (!imageError && isValidImageSrc(pro_url_foto)) {
            return pro_url_foto;
        }
        return "/placeholder.jpg";
    };

    const handleImageError = () => {
        if (!imageError) {
            setImageError(true);
            setImageSrc("/placeholder.jpg");
        }
    };

    return (
        <div className="relative flex h-full w-full flex-col gap-2.5 overflow-hidden rounded-xl bg-[var(--white-100)] p-3 shadow-md ring-1 ring-[var(--rose)]/25 sm:gap-3 sm:rounded-2xl sm:p-4">
            <PromoOfferRibbon />

            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-gray-50 sm:aspect-[5/4]">
                <div className="absolute left-2 top-2 z-10 flex max-w-[calc(100%-1rem)] flex-col items-start gap-1.5">
                    <span className="max-w-full truncate rounded-md bg-[var(--violet-100)] px-1.5 py-0.5 text-[9px] font-semibold text-[var(--violet)] shadow-sm sm:text-[10px]">
                        {suc_nom}
                    </span>
                </div>

                {discountLabel ? (
                    <div className="absolute bottom-2 left-2 z-10 flex max-w-[calc(100%-1rem)]">
                        <span className={`${PROMO_DISCOUNT_BADGE_CLASS} text-center tracking-tight`}>
                            {discountLabel}
                        </span>
                    </div>
                ) : null}

                {imageError && imageSrc === "/placeholder.jpg" ? (
                    <div className="flex h-full w-full items-center justify-center bg-gray-200">
                        <span className="text-sm text-gray-400">Sin imagen</span>
                    </div>
                ) : (
                    <Image
                        src={getImageSrc()}
                        alt={pro_nom || "Promoción"}
                        className="h-full w-full object-cover"
                        width={640}
                        height={480}
                        sizes={IMAGE_SIZES.productGrid}
                        unoptimized={pro_url_foto?.includes("firebasestorage.googleapis.com")}
                        onError={handleImageError}
                        onLoad={() => {
                            if (imageError) setImageError(false);
                        }}
                    />
                )}
            </div>

            <h3 className="line-clamp-2 min-h-9 w-full shrink-0 px-0.5 text-center text-sm font-bold leading-tight text-[var(--black)] sm:min-h-10 sm:text-base">
                {pro_nom}
            </h3>

            <Button
                variant="promocion"
                fullWidth
                size="sm"
                className="!px-3 !py-1.5 !text-[11px] w-full shrink-0 whitespace-nowrap rounded-md text-center font-medium sm:!py-2 sm:!text-xs"
                onClick={handleVerDetalles}
            >
                Ver oferta
            </Button>
        </div>
    );
}
