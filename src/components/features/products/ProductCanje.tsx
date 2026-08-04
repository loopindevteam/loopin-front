import { Product as ProductType } from "@/types/product";
import Button from "@/components/ui/buttons/Button";
import { useModalStore } from "@/stores/useModalStore";
import { useProductoStore } from "@/stores/useProductStore";
import toast from "react-hot-toast";
import Image from "next/image";
import { IMAGE_SIZES } from "@/lib/next-image/imageSizes";
import { useState } from "react";
import { isValidImageSrc } from "@/utils/imageUrl";

const PUNTOS_BADGE_CLASS =
    "max-w-[min(100%,15rem)] rounded-full px-2.5 py-1 text-[10px] sm:text-xs font-bold leading-none shadow-md ring-1 ring-white/30 backdrop-blur-md";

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

    const handleOpenModal = (producto: ProductType) => {
        if (producto.pro_cantidad_disp === 0 || producto.pro_cantidad_disp === null) {
            toast.error("No hay stock disponible para este producto");
            return;
        }
        if (producto.pro_activo === 0) {
            toast.error("El producto no está activo");
            return;
        }
        openModal("confirmacion-cupon");
        setProducto(producto);
    };

    const alcanza = puntos >= pro_puntos_canje;
    const puntosRestantes = Math.max(0, pro_puntos_canje - puntos);

    const buttonLabel = !hasRestaurantSelected
        ? "Seleccione un comercio"
        : !alcanza
            ? puntos === 0
                ? "No tenés puntos"
                : `Te faltan ${puntosRestantes} puntos`
            : "Canjear";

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
        <div className="flex h-full w-full flex-col overflow-hidden rounded-xl bg-[var(--white-100)] shadow-md sm:rounded-2xl">
            <div className="relative aspect-square w-full overflow-hidden bg-gray-50">
                <div className="absolute left-2 top-2 z-10 flex max-w-[calc(100%-1rem)] flex-col items-start gap-1.5">
                    {!hasRestaurantSelected && (
                        <span className="max-w-full truncate rounded-full bg-black/45 px-2.5 py-1 text-[9px] font-semibold text-white shadow-sm ring-1 ring-white/20 backdrop-blur-md sm:text-[10px]">
                            {suc_nom}
                        </span>
                    )}
                    <span className={`${PUNTOS_BADGE_CLASS} bg-emerald-500/70 text-white`}>
                        {pro_puntos_canje} Puntos
                    </span>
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

                <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/75 via-black/25 to-transparent px-2.5 pb-2 pt-6">
                    <h3 className="line-clamp-2 text-sm font-bold leading-tight text-white drop-shadow-sm sm:text-base">
                        {pro_nom}
                    </h3>
                </div>
            </div>

            <div className="p-2 sm:p-2.5">
                <Button
                    variant="primary"
                    fullWidth
                    size="sm"
                    className="!min-h-9 !px-3 !py-1 !text-[11px] w-full shrink-0 whitespace-nowrap rounded-md bg-[var(--violet)] text-center font-medium text-white sm:!text-xs"
                    disabled={!alcanza || !hasRestaurantSelected}
                    onClick={() => handleOpenModal(product)}
                >
                    {buttonLabel}
                </Button>
            </div>
        </div>
    );
}
