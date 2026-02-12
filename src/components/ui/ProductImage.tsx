'use client';

interface ProductImageProps {
    src?: string | null;
    alt: string;
    size?: number;
    className?: string;
}

// Placeholder SVG base64 (icono de comida - nunca falla)
const PLACEHOLDER_IMAGE =
    'data:image/svg+xml;base64,' +
    btoa(`
<svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="40" height="40" fill="#f3f4f6" rx="8"/>
    <path d="M16 18a2 2 0 0 1 4 0v4a2 2 0 0 1-4 0v-4zM22 18a2 2 0 0 1 4 0v4a2 2 0 0 1-4 0v-4z" fill="#9ca3af"/>
    <path d="M14 26h12v2H14v-2z" fill="#9ca3af"/>
</svg>
`);

export const ProductImage = ({ src, alt, size = 40, className = '' }: ProductImageProps) => {
    const sizeClass = size === 32 ? 'h-8 w-8' : 'h-10 w-10';

    return (
        <div className={`shrink-0 ${sizeClass}`}>
            <img
                className={`${sizeClass} rounded-lg object-cover border border-gray-200 ${className}`}
                src={src || PLACEHOLDER_IMAGE}
                alt={alt}
                onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    if (target.src !== PLACEHOLDER_IMAGE) {
                        target.src = PLACEHOLDER_IMAGE;
                    }
                }}
            />
        </div>
    );
};
