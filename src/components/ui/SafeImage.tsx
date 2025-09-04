import Image from 'next/image';
import { useState } from 'react';

interface SafeImageProps {
    src: string;
    alt: string;
    width: number;
    height: number;
    className?: string;
    fallbackText?: string;
    fallbackColor?: string;
    priority?: boolean;
}

export const SafeImage = ({
    src,
    alt,
    width,
    height,
    className = '',
    fallbackText,
    fallbackColor = 'var(--violet)',
    priority = false
}: SafeImageProps) => {
    const [imageError, setImageError] = useState(false);

    // Verificar si la URL es válida
    const isValidImageUrl = (url: string): boolean => {
        if (!url || typeof url !== 'string') return false;

        const invalidUrls = ['URL', 'url', 'NULL', 'null', '', '#', 'undefined', 'placeholder'];
        const trimmedUrl = url.trim();

        if (invalidUrls.includes(trimmedUrl)) return false;

        return (
            trimmedUrl.startsWith('/') ||
            trimmedUrl.startsWith('http://') ||
            trimmedUrl.startsWith('https://')
        );
    };

    const urlEsValida = isValidImageUrl(src);
    const mostrarFallback = !urlEsValida || imageError;

    const getSiglas = (text: string): string => {
        if (!text) return 'IMG';

        return text
            .trim()
            .split(/\s+/)
            .filter(word => word.length > 0)
            .map(word => word.charAt(0).toUpperCase())
            .join('')
            .slice(0, 3);
    };

    if (mostrarFallback) {
        return (
            <div
                className={`flex items-center justify-center rounded-md ${className}`}
                style={{
                    backgroundColor: fallbackColor,
                    width: `${width}px`,
                    height: `${height}px`,
                    minWidth: `${width}px`,
                    minHeight: `${height}px`
                }}
            >
                <span className="font-bold text-white text-lg tracking-wider">
                    {fallbackText || getSiglas(alt)}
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
            onError={() => {
                setImageError(true);
            }}
        />
    );
};