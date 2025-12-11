import { Product as ProductType } from "@/types/product";
import Button from "./ui/buttons/Button";
import { useModalStore } from "@/stores/useModalStore";
import { useProductoStore } from "@/stores/useProductStore";
import toast from "react-hot-toast";
import Image from "next/image";
import { useState } from "react";

interface ProductProps {
    product: ProductType;
    puntos: number;
    hasRestaurantSelected?: boolean;
}

export default function Product({ product, puntos, hasRestaurantSelected }: ProductProps) {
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
    const puntosRestantes = Math.abs(puntos - pro_puntos_canje);

    const isValidSrc = (src: string | null | undefined): boolean => {
        if (!src || typeof src !== 'string') return false;
        const trimmed = src.trim();
        return trimmed.startsWith("/") || trimmed.startsWith("http://") || trimmed.startsWith("https://");
    };

    // Determinar la URL de la imagen
    const getImageSrc = (): string => {
        // Si hay un error y se estableció un src alternativo, usarlo
        if (imageError && imageSrc) return imageSrc;
        // Si no hay error, usar la URL original
        if (!imageError && isValidSrc(product.pro_url_foto)) {
            return product.pro_url_foto;
        }
        // Fallback a placeholder
        return "/placeholder.jpg";
    };

    const handleImageError = () => {
        if (!imageError) {
            setImageError(true);
            // Intentar con placeholder si la imagen original falla
            setImageSrc("/placeholder.jpg");
        }
    };

    return (
        <div className="w-full h-full flex flex-col items-center rounded-lg sm:rounded-2xl shadow-md bg-[var(--white-100)] p-2 sm:p-4 gap-1.5 sm:gap-3">
            <span className="text-[10px] sm:text-xs font-semibold text-[var(--violet)] bg-[var(--violet-100)] px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-md -mt-1 flex-shrink-0">
                {suc_nom}
            </span>

            <div className="w-full min-h-[250px] sm:min-h-[150px] aspect-[3/3] flex items-center justify-center overflow-hidden rounded-lg bg-gray-50">
                {imageError && imageSrc === "/placeholder.jpg" ? (
                    <div className="w-full h-full flex items-center justify-center bg-gray-200">
                        <span className="text-gray-400 text-sm">Sin imagen</span>
                    </div>
                ) : (
                    <Image
                        src={getImageSrc()}
                        alt={pro_nom || "Producto"}
                        className="w-full h-full object-cover"
                        width={2000}
                        height={2000}
                        unoptimized={product.pro_url_foto?.includes('firebasestorage.googleapis.com')}
                        onError={handleImageError}
                        onLoad={() => {
                            if (imageError) setImageError(false);
                        }}
                    />
                )}
            </div>

            <h3 className="font-bold text-[var(--black)] text-center text-sm sm:text-xl leading-tight flex items-center justify-center px-1 break-words w-full flex-shrink-0">
                {pro_nom}
            </h3>

            {hasRestaurantSelected ? (
                <div className="w-full flex flex-col items-center rounded-lg px-2 sm:px-3 py-1.5 sm:py-2 text-center text-[var(--white)] gap-1 sm:gap-2 flex-shrink-0">
                    <div className="flex items-center gap-2">
                        <p
                            className="text-sm sm:text-xl font-bold leading-tight"
                            style={{ color: alcanza ? "var(--violet-200)" : "var(--rose)" }}
                        >
                            {pro_puntos_canje} puntos
                        </p>
                    </div>
                    <p
                        className="text-xs sm:text-md leading-tight"
                        style={{ color: alcanza ? "var(--violet-200)" : "var(--rose)" }}
                    >
                        Te {alcanza ? "quedarán" : "faltan"}{" "}
                        <span className="font-semibold">{puntosRestantes} puntos</span>{" "}
                        {alcanza ? "después del canje" : "para realizar el canje"}
                    </p>
                </div>
            ) : (
                // Mostrar solo el costo del producto
                <div className="w-full flex flex-col items-center rounded-lg px-2 sm:px-3 py-1.5 sm:py-2 text-center text-[var(--white)] gap-1 sm:gap-2 bg-[var(--violet-50)] flex-shrink-0">
                    <p className="text-sm sm:text-xl font-extrabold leading-tight text-[var(--violet)]">
                        {pro_puntos_canje}
                    </p>
                    <p className="text-xs sm:text-md leading-tight text-[var(--violet)]">
                        Puntos para canjear
                    </p>
                </div>
            )}

            <Button
                variant="primary"
                fullWidth
                size="lg"
                className="w-full py-2 sm:py-3 px-2 sm:px-4 bg-[var(--violet)] text-white text-center rounded-lg font-medium text-xs sm:text-base flex-shrink-0"
                disabled={!alcanza || !hasRestaurantSelected}
                onClick={() => handleOpenModal(product)}
            >
                {hasRestaurantSelected ? "Canjear" : "Seleccione un comercio"}
            </Button>
        </div>
    );
}