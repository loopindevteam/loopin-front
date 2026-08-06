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
    fallbackColor?: string;
    priority?: boolean;
    sizes?: string;
}

export const SafeImage = ({
    src,
    alt,
    width,
    height,
    className = '',
    fallbackText,
    fallbackColor = 'var(--lp-color-action-secondary)',
    priority = false,
    sizes,
}: SafeImageProps) => {
    const [imageError, setImageError] = useState(false);
    const resolvedSizes = sizes ?? fixedSizePx(Math.max(width, height));

    const urlEsValida = isValidImageUrl(src);
    const mostrarFallback = !urlEsValida || imageError;

    if (mostrarFallback) {
        const initials = getImageSiglas(fallbackText || alt, '◆', 2);
        return (
            <div
                className={`flex items-center justify-center rounded-md ${className}`}
                style={{
                    backgroundColor: fallbackColor,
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
