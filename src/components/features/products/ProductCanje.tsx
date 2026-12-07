import { Product as ProductType } from "@/types/product";
import Button from "@/components/ui/buttons/Button";
import { useModalStore } from "@/stores/useModalStore";
import { useProductoStore } from "@/stores/useProductStore";
import toast from "react-hot-toast";
import Image from "next/image";
import { Star } from "lucide-react";
import { IMAGE_SIZES } from "@/lib/next-image/imageSizes";
import { useEffect, useState } from "react";
import { isValidImageSrc } from "@/utils/imageUrl";

const ACTION_CHIP_BASE =
    "!min-h-9 !h-9 !min-w-0 !w-full !border-0 !px-3 !py-0 !text-xs whitespace-nowrap text-center font-semibold shadow-sm";

/** Umbral “cerca”: ≤ 25% del costo del producto. */
const CLOSE_RATIO = 0.25;

type Affordance = "ready" | "close" | "far";

const ACTION_CHIP_TONE: Record<Affordance, string> = {
    ready: "!bg-white !text-[var(--success)] hover:!bg-[var(--success-50)]",
    close: "!bg-white !text-[var(--warning-800)] hover:!bg-[var(--warning-50)]",
    far: "!bg-white !text-[var(--error)] hover:!bg-[var(--error-50)]",
};

export function ProductCanje({
    product,
    puntos,
    hasRestaurantSelected,
    showCommerceBadge = true,
    interactive = true,
}: {
    product: ProductType;
    puntos: number;
    hasRestaurantSelected?: boolean;
    /** Hide on that commerce's own page; show everywhere else (e.g. home feed). */
    showCommerceBadge?: boolean;
    /** false = solo presentación (preview en modal de producto). */
    interactive?: boolean;
}) {
    const { pro_nom, pro_puntos_canje, suc_nom } = product;
    const [imageError, setImageError] = useState(false);

    const openModal = useModalStore((state) => state.openModal);
    const setProducto = useProductoStore((state) => state.setProducto);

    const alcanza = puntos >= pro_puntos_canje;
    const puntosRestantes = Math.max(0, pro_puntos_canje - puntos);
    const closeThreshold = Math.max(1, Math.ceil(pro_puntos_canje * CLOSE_RATIO));
    const affordance: Affordance = alcanza
        ? "ready"
        : puntosRestantes <= closeThreshold
          ? "close"
          : "far";

    const handlePress = () => {
        if (!interactive) return;
        if (!hasRestaurantSelected) {
            toast.error("Elegí un comercio para canjear.");
            return;
        }
        if (!alcanza) {
            toast.error(
                puntosRestantes === 1
                    ? "Te falta 1 punto para canjear este producto."
                    : `Te faltan ${puntosRestantes.toLocaleString("es-AR")} puntos para canjear este producto.`
            );
            return;
        }
        if (product.pro_cantidad_disp === 0 || product.pro_cantidad_disp === null) {
            toast.error("Este producto no tiene stock disponible.");
            return;
        }
        if (product.pro_activo === 0) {
            toast.error("El producto no está activo");
            return;
        }
        openModal("confirmacion-cupon");
        setProducto(product);
    };

    const photoSrc = product.pro_url_foto;
    const hasValidImage = !imageError && isValidImageSrc(photoSrc);
    const unoptimized =
        Boolean(photoSrc?.includes("firebasestorage.googleapis.com")) ||
        Boolean(photoSrc?.startsWith("blob:")) ||
        Boolean(photoSrc?.startsWith("data:"));

    useEffect(() => {
        setImageError(false);
    }, [photoSrc]);

    const handleImageError = () => {
        if (!imageError) {
            setImageError(true);
        }
    };

    return (
        <div
            className="relative aspect-[3/4] h-full w-full overflow-hidden rounded-2xl shadow-md"
            aria-hidden={!interactive ? true : undefined}
        >
            <div className="absolute left-2 top-2 z-10 flex max-w-[calc(100%-1rem)] flex-col items-start gap-1.5">
                {showCommerceBadge && suc_nom ? (
                    <span className="max-w-full truncate rounded-full bg-black/45 px-2.5 py-1 text-xs font-semibold text-white shadow-sm ring-1 ring-white/20 backdrop-blur-md">
                        {suc_nom}
                    </span>
                ) : null}
            </div>

            {hasValidImage ? (
                <Image
                    src={photoSrc}
                    alt={pro_nom || "Producto"}
                    className="h-full w-full object-cover"
                    width={640}
                    height={480}
                    sizes={IMAGE_SIZES.productGrid}
                    unoptimized={unoptimized}
                    onError={handleImageError}
                />
            ) : (
                <div className="flex h-full w-full items-center justify-center bg-gray-200">
                    <span className="text-sm text-gray-400">Sin imagen</span>
                </div>
            )}

            <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-1 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-2.5 pb-2.5 pt-10">
                <h3 className="line-clamp-2 text-sm font-bold leading-tight text-white drop-shadow-sm sm:text-base">
                    {pro_nom || "Nombre del producto"}
                </h3>

                <Button
                    variant="primary"
                    fullWidth
                    size="sm"
                    rounded="full"
                    className={`${ACTION_CHIP_BASE} ${ACTION_CHIP_TONE[affordance]} ${
                        interactive ? "" : "!pointer-events-none"
                    }`}
                    onClick={handlePress}
                    tabIndex={interactive ? undefined : -1}
                >
                    <Star size={12} className="shrink-0 fill-current" />
                    {pro_puntos_canje || 0} puntos
                </Button>
            </div>
        </div>
    );
}
