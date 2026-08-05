import { Product as ProductType } from "@/types/product";
import Button from "@/components/ui/buttons/Button";
import { useModalStore } from "@/stores/useModalStore";
import { useProductoStore } from "@/stores/useProductStore";
import toast from "react-hot-toast";
import Image from "next/image";
import { Ticket, Lock, Star } from "lucide-react";
import { IMAGE_SIZES } from "@/lib/next-image/imageSizes";
import { useState } from "react";
import { isValidImageSrc } from "@/utils/imageUrl";

const PILL_HEIGHT_CLASS = "h-9 flex items-center justify-center";
const PUNTOS_BADGE_CLASS = `${PILL_HEIGHT_CLASS} shrink-0 gap-1 rounded-full bg-black/45 px-2.5 text-[10px] sm:text-xs font-bold leading-none text-white shadow-sm ring-1 ring-white/20 backdrop-blur-md`;

export function ProductCanje({
    product,
    puntos,
    hasRestaurantSelected,
}: {
    product: ProductType;
    puntos: number;
    hasRestaurantSelected?: boolean;
}) {
    const { pro_nom, pro_puntos_canje, suc_nom } = product;
    const [imageError, setImageError] = useState(false);
    const [imageSrc, setImageSrc] = useState<string | null>(null);

    const openModal = useModalStore((state) => state.openModal);
    const setProducto = useProductoStore((state) => state.setProducto);

    const alcanza = puntos >= pro_puntos_canje;
    const puntosRestantes = Math.max(0, pro_puntos_canje - puntos);

    const handlePress = () => {
        if (!hasRestaurantSelected) {
            toast.error("Seleccioná un comercio para canjear");
            return;
        }
        if (!alcanza) {
            toast.error(`Te faltan ${puntosRestantes} puntos para canjear`);
            return;
        }
        if (product.pro_cantidad_disp === 0 || product.pro_cantidad_disp === null) {
            toast.error("No hay stock disponible para este producto");
            return;
        }
        if (product.pro_activo === 0) {
            toast.error("El producto no está activo");
            return;
        }
        openModal("confirmacion-cupon");
        setProducto(product);
    };

    const buttonLabel = alcanza ? (
        <>
            <Ticket size={14} className="shrink-0" />
            Canjear
        </>
    ) : puntos === 0 ? (
        // El déficit acá es siempre igual al costo (badge verde) - repetir
        // el mismo número en las dos pastillas es redundante. Solo cuando
        // hay puntos parciales el déficit es información nueva de verdad.
        <>
            <Lock size={14} className="shrink-0" />
            Sin puntos
        </>
    ) : (
        `-${puntosRestantes} puntos`
    );

    const getImageSrc = (): string => {
        if (imageError && imageSrc) return imageSrc;
        if (!imageError && isValidImageSrc(product.pro_url_foto)) {
            return product.pro_url_foto;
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
        <div className="relative aspect-[3/4] h-full w-full overflow-hidden rounded-2xl shadow-md">
            <div className="absolute left-2 top-2 z-10 flex max-w-[calc(100%-1rem)] flex-col items-start gap-1.5">
                {!hasRestaurantSelected && (
                    <span className="max-w-full truncate rounded-full bg-black/45 px-2.5 py-1 text-[9px] font-semibold text-white shadow-sm ring-1 ring-white/20 backdrop-blur-md sm:text-[10px]">
                        {suc_nom}
                    </span>
                )}
            </div>

            {imageError && imageSrc === "/placeholder.jpg" ? (
                <div className="flex h-full w-full items-center justify-center bg-gray-200">
                    <span className="text-sm text-gray-400">Sin imagen</span>
                </div>
            ) : (
                <Image
                    src={getImageSrc()}
                    alt={pro_nom || "Producto"}
                    className="h-full w-full object-cover"
                    width={640}
                    height={480}
                    sizes={IMAGE_SIZES.productGrid}
                    unoptimized={product.pro_url_foto?.includes("firebasestorage.googleapis.com")}
                    onError={handleImageError}
                    onLoad={() => {
                        if (imageError) setImageError(false);
                    }}
                />
            )}

            <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-2 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-2.5 pb-2.5 pt-10">
                <h3 className="line-clamp-2 text-sm font-bold leading-tight text-white drop-shadow-sm sm:text-base">
                    {pro_nom}
                </h3>

                <div className="flex items-center gap-1.5">
                    <span className={PUNTOS_BADGE_CLASS}>
                        <Star size={12} className="shrink-0 fill-current" />
                        {pro_puntos_canje}
                    </span>

                    <Button
                        variant="primary"
                        fullWidth
                        size="sm"
                        className="!min-h-9 !h-9 !min-w-0 !flex-1 !border-0 !bg-white !px-3 !py-0 !text-[11px] whitespace-nowrap rounded-full text-center font-semibold !text-[var(--violet)] shadow-sm hover:!bg-white sm:!text-xs"
                        onClick={handlePress}
                    >
                        {buttonLabel}
                    </Button>
                </div>
            </div>
        </div>
    );
}
