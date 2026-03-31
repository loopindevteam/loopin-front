import { Product as ProductType } from "@/types/product";
import { CodigoPromocional } from "@/types/codigos";
import Button from "./ui/buttons/Button";
import { useModalStore } from "@/stores/useModalStore";
import { useProductoStore } from "@/stores/useProductStore";
import { useCodigoPromocionalStore } from "@/stores/useCodigoPromocionalState";
import toast from "react-hot-toast";
import Image from "next/image";
import { useState } from "react";

type ProductProps =
    | {
          variant?: "producto";
          product: ProductType;
          puntos: number;
          hasRestaurantSelected?: boolean;
      }
    | {
          variant: "promocional";
          codigoPromocional: CodigoPromocional;
      };

export default function Product(props: ProductProps) {
    const isPromo = props.variant === "promocional";

    if (isPromo) {
        return <ProductPromocional codigoPromocional={props.codigoPromocional} />;
    }

    return (
        <ProductCanje
            product={props.product}
            puntos={props.puntos}
            hasRestaurantSelected={props.hasRestaurantSelected}
        />
    );
}

function ProductPromocional({ codigoPromocional }: { codigoPromocional: CodigoPromocional }) {
    const { pro_nom, pro_url_foto, suc_nom, cod_prom_desc } = codigoPromocional;
    const [imageError, setImageError] = useState(false);
    const [imageSrc, setImageSrc] = useState<string | null>(null);

    const openModal = useModalStore((state) => state.openModal);
    const setCodigoPromocional = useCodigoPromocionalStore((state) => state.setCodigoPromocional);

    const handleVerDetalles = () => {
        setCodigoPromocional(codigoPromocional);
        openModal("codigoPromocional");
    };

    const isValidSrc = (src: string | null | undefined): boolean => {
        if (!src || typeof src !== "string") return false;
        const trimmed = src.trim();
        return trimmed.startsWith("/") || trimmed.startsWith("http://") || trimmed.startsWith("https://");
    };

    const getImageSrc = (): string => {
        if (imageError && imageSrc) return imageSrc;
        if (!imageError && isValidSrc(pro_url_foto)) {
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

    const promoBadgeClass =
        "max-w-[min(100%,8rem)] rounded-md px-2 py-1 text-[10px] sm:text-xs font-extrabold leading-none shadow-md ring-1 ring-white/40 bg-gradient-to-br from-[var(--rose)] to-[var(--rose-400)] text-white";

    return (
        <div className="flex h-full w-full flex-col gap-2.5 rounded-xl bg-[var(--white-100)] p-3 shadow-md ring-1 ring-[var(--rose)]/15 sm:gap-3 sm:rounded-2xl sm:p-4">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-gray-50 sm:aspect-[5/4]">
                <div className="absolute left-2 top-2 z-10 flex max-w-[calc(100%-5rem)] flex-col items-start gap-1.5">
                    <span className="max-w-full truncate rounded-md bg-[var(--violet-100)] px-1.5 py-0.5 text-[9px] font-semibold text-[var(--violet)] shadow-sm sm:text-[10px]">
                        {suc_nom}
                    </span>
                </div>

                {cod_prom_desc != null && String(cod_prom_desc).trim() !== "" && (
                    <div className="absolute right-2 top-2 z-10 flex max-w-[calc(100%-5rem)] justify-end">
                        <span className={`${promoBadgeClass} text-center tracking-tight`}>
                            {String(cod_prom_desc).trim()}
                        </span>
                    </div>
                )}

                {imageError && imageSrc === "/placeholder.jpg" ? (
                    <div className="flex h-full w-full items-center justify-center bg-gray-200">
                        <span className="text-sm text-gray-400">Sin imagen</span>
                    </div>
                ) : (
                    <Image
                        src={getImageSrc()}
                        alt={pro_nom || "Promoción"}
                        className="h-full w-full object-cover"
                        width={2000}
                        height={2000}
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
                variant="primary"
                fullWidth
                size="sm"
                className="!px-3 !py-1.5 !text-[11px] w-full shrink-0 whitespace-nowrap rounded-md bg-[var(--violet)] text-center font-medium text-white sm:!py-2 sm:!text-xs"
                onClick={handleVerDetalles}
            >
                Ver detalles
            </Button>
        </div>
    );
}

function ProductCanje({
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

    const isValidSrc = (src: string | null | undefined): boolean => {
        if (!src || typeof src !== "string") return false;
        const trimmed = src.trim();
        return trimmed.startsWith("/") || trimmed.startsWith("http://") || trimmed.startsWith("https://");
    };

    const getImageSrc = (): string => {
        if (imageError && imageSrc) return imageSrc;
        if (!imageError && isValidSrc(product.pro_url_foto)) {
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

    const puntosBadgeClass =
        "max-w-[min(100%,15rem)] rounded-md px-2 py-1 text-[10px] sm:text-xs font-bold leading-none shadow-md ring-1 ring-white/30";

    return (
        <div className="flex h-full w-full flex-col gap-2.5 rounded-xl bg-[var(--white-100)] p-3 shadow-md sm:gap-3 sm:rounded-2xl sm:p-4">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-gray-50 sm:aspect-[5/4]">
                <div className="absolute left-2 top-2 z-10 flex max-w-[calc(100%-1rem)] flex-col items-start gap-1.5">
                    <span className="max-w-full truncate rounded-md bg-[var(--violet-100)] px-1.5 py-0.5 text-[9px] font-semibold text-[var(--violet)] shadow-sm sm:text-[10px]">
                        {suc_nom}
                    </span>
                    <div className="flex flex-col items-start gap-1">
                        <span className={`${puntosBadgeClass} bg-emerald-500 text-white`}>
                            {pro_puntos_canje} Puntos
                        </span>
                        {hasRestaurantSelected && !alcanza && (
                            <span className="max-w-[min(100%,15rem)] rounded-md bg-rose-600/95 px-1.5 py-0.5 text-[9px] font-semibold leading-tight text-white shadow-md ring-1 ring-white/25 sm:text-[10px]">
                                <span className="sm:hidden">Faltan {puntosRestantes}</span>
                                <span className="hidden sm:inline">Faltan {puntosRestantes} para canjear</span>
                            </span>
                        )}
                    </div>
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
                        width={2000}
                        height={2000}
                        unoptimized={product.pro_url_foto?.includes("firebasestorage.googleapis.com")}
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
                variant="primary"
                fullWidth
                size="sm"
                className="!px-3 !py-1.5 !text-[11px] w-full shrink-0 whitespace-nowrap rounded-md bg-[var(--violet)] text-center font-medium text-white sm:!py-2 sm:!text-xs"
                disabled={!alcanza || !hasRestaurantSelected}
                onClick={() => handleOpenModal(product)}
            >
                {hasRestaurantSelected ? "Canjear" : "Seleccione un comercio"}
            </Button>
        </div>
    );
}
