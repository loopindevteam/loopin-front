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
    fallbackColor = 'var(--violet)',
    priority = false,
    sizes,
}: SafeImageProps) => {
    const [imageError, setImageError] = useState(false);
    const resolvedSizes = sizes ?? fixedSizePx(Math.max(width, height));

    const urlEsValida = isValidImageUrl(src);
    const mostrarFallback = !urlEsValida || imageError;

    if (mostrarFallback) {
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
            >
                <span className="font-bold text-white text-lg tracking-wider">
                    {fallbackText || getImageSiglas(alt)}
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
