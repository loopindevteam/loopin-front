'use client';

import Image from 'next/image';
import { useState } from 'react';
import { fixedSizePx } from '@/lib/next-image/imageSizes';

interface ProductImageProps {
    src?: string | null;
    alt: string;
    size?: number;
    className?: string;
}

const PLACEHOLDER_IMAGE =
    'data:image/svg+xml;base64,' +
    btoa(`
<svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="40" height="40" fill="#f3f4f6" rx="8"/>
    <path d="M16 18a2 2 0 0 1 4 0v4a2 2 0 0 1-4 0v-4zM22 18a2 2 0 0 1 4 0v4a2 2 0 0 1-4 0v-4z" fill="#9ca3af"/>
    <path d="M14 26h12v2H14v-2z" fill="#9ca3af"/>
</svg>
`);

function isOptimizableSrc(src: string): boolean {
    return !src.startsWith('data:');
}

export const ProductImage = ({ src, alt, size = 40, className = '' }: ProductImageProps) => {
    const dimension = size === 32 ? 32 : 40;
    const sizeClass = size === 32 ? 'h-8 w-8' : 'h-10 w-10';
    const [failed, setFailed] = useState(false);

    const hasSrc = Boolean(src?.trim()) && !failed;
    const imageSrc = hasSrc ? src!.trim() : PLACEHOLDER_IMAGE;

    return (
        <div className={`relative shrink-0 ${sizeClass}`}>
            <Image
                src={imageSrc}
                alt={alt}
                width={dimension}
                height={dimension}
                sizes={fixedSizePx(dimension)}
                unoptimized={!hasSrc || !isOptimizableSrc(imageSrc)}
                className={`${sizeClass} rounded-lg object-cover border border-gray-200 ${className}`}
                onError={() => setFailed(true)}
            />
        </div>
    );
};
