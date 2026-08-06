'use client';

import Image from 'next/image';
import { useState } from 'react';
import { getCleanUrl } from '@/data/utils';
import { fixedSizePx } from '@/lib/next-image/imageSizes';
import { getImageSiglas, isValidImageUrl } from '@/utils/imageUrl';
import { cn } from '@/utils/utils';

export type CommerceLogoShape = 'circle' | 'rounded';

type CommerceLogoSize = number | { width: number; height: number };

export interface CommerceLogoProps {
    src?: string | null;
    name: string;
    /** Diámetro (circle) o lado; o `{ width, height }` para slots rectangulares (cards). */
    size?: CommerceLogoSize;
    shape?: CommerceLogoShape;
    className?: string;
    priority?: boolean;
    sizes?: string;
}

function resolveBox(size: CommerceLogoSize): { width: number; height: number } {
    if (typeof size === 'number') return { width: size, height: size };
    return size;
}

/**
 * Logo de comercio unificado (hero, card, sticky, credencial).
 * Misma foto o iniciales (máx. 2) — nunca el nombre completo ni ◆.
 */
export function CommerceLogo({
    src,
    name,
    size = 44,
    shape = 'circle',
    className = '',
    priority = false,
    sizes,
}: CommerceLogoProps) {
    const [imageError, setImageError] = useState(false);
    const { width, height } = resolveBox(size);
    const logoUrl = getCleanUrl(src ?? '');
    const showImage = isValidImageUrl(logoUrl) && !imageError;
    const resolvedSizes = sizes ?? fixedSizePx(Math.max(width, height));
    const glyphSize = Math.max(11, Math.round(Math.min(width, height) * 0.32));
    const initials = getImageSiglas(name, '?', 2);

    return (
        <div
            className={cn(
                'flex shrink-0 items-center justify-center overflow-hidden border border-[var(--lp-color-border)] bg-white',
                shape === 'circle' ? 'rounded-full' : 'rounded-lg',
                className
            )}
            style={{ width, height, minWidth: width, minHeight: height }}
            role="img"
            aria-label={name ? `Logo de ${name}` : 'Logo del comercio'}
        >
            {showImage ? (
                <Image
                    src={logoUrl}
                    alt=""
                    width={width}
                    height={height}
                    className="size-full object-contain p-1"
                    priority={priority}
                    sizes={resolvedSizes}
                    onError={() => setImageError(true)}
                />
            ) : (
                <span
                    className="font-bold leading-none tracking-wide text-[var(--commerce-brand,var(--lp-color-action-primary))]"
                    style={{ fontSize: glyphSize }}
                    aria-hidden
                >
                    {initials}
                </span>
            )}
        </div>
    );
}
