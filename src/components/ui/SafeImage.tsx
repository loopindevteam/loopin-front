import Image from 'next/image';
import { useState } from 'react';
import { fixedSizePx } from '@/lib/next-image/imageSizes';
import { getImageSiglas, isValidImageUrl } from '@/utils/imageUrl';

interface SafeImageProps {
    src: string;
    alt: string;
    width: number;
    height: number;
    className?: string;
    /** Texto fuente para iniciales (máx. 2). No se muestra el string completo. */
    fallbackText?: string;
    priority?: boolean;
    sizes?: string;
}

/**
 * Imagen con fallback tipo hero: iniciales en chip suave (nunca el nombre completo).
 * Las clases de `className` solo aplican a la imagen real, no al fallback.
 */
export const SafeImage = ({
    src,
    alt,
    width,
    height,
    className = '',
    fallbackText,
    priority = false,
    sizes,
}: SafeImageProps) => {
    const [imageError, setImageError] = useState(false);
    const resolvedSizes = sizes ?? fixedSizePx(Math.max(width, height));

    const urlEsValida = isValidImageUrl(src);
    const mostrarFallback = !urlEsValida || imageError;

    if (mostrarFallback) {
        const initials = getImageSiglas(fallbackText || alt, '?', 2);
        return (
            <div
                className="flex shrink-0 items-center justify-center rounded-lg bg-[var(--lp-color-action-secondary)]"
                style={{
                    width: `${width}px`,
                    height: `${height}px`,
                    minWidth: `${width}px`,
                    minHeight: `${height}px`,
                }}
                role="img"
                aria-label={alt || fallbackText || 'Imagen'}
            >
                <span className="text-sm font-bold tracking-wide text-[var(--lp-color-action-primary)] md:text-base">
                    {initials}
                </span>
            </div>
        );
    }

    return (
        <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            className={className}
            priority={priority}
            sizes={resolvedSizes}
            onError={() => {
                setImageError(true);
            }}
        />
    );
};
