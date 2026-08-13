'use client';
import React, { memo } from 'react';
import { Package, Check } from 'lucide-react';
import { Product } from '@/types/product';
import Image from 'next/image';
import { IMAGE_SIZES } from '@/lib/next-image/imageSizes';
import { cn } from '@/utils/utils';

export interface ProductoCardProps {
    producto: Product;
    onSelect: (producto: Product) => void;
    isSelected?: boolean;
    className?: string;
}

function ProductoCardInner({
    producto,
    onSelect,
    isSelected = false,
    className = '',
}: ProductoCardProps) {
    const handleClick = () => {
        onSelect(producto);
    };

    return (
        <button
            type="button"
            className={cn(
                'relative w-full rounded-[var(--lp-radius-lg)] text-left cursor-pointer transition-shadow duration-200',
                isSelected ? 'shadow-lg' : 'hover:shadow-md',
                className
            )}
            onClick={handleClick}
        >
            <div
                className={cn(
                    'relative flex h-full flex-col overflow-hidden rounded-[var(--lp-radius-lg)] border-2 bg-[var(--lp-color-surface)] p-3 sm:p-4',
                    isSelected
                        ? 'border-[var(--rose)] ring-2 ring-[var(--rose)] ring-offset-0'
                        : 'border-[var(--lp-color-border)] hover:border-[var(--rose)]'
                )}
            >
                {isSelected && (
                    <div className="absolute top-2 right-2 z-10 bg-[var(--rose)] text-white rounded-full p-1 shadow-md">
                        <Check size={14} aria-hidden />
                    </div>
                )}

                <div className="relative mb-2 aspect-square w-full shrink-0 overflow-hidden rounded-[var(--lp-radius-sm)] bg-[var(--lp-color-surface-subtle)] sm:mb-3">
                    {producto.pro_url_foto ? (
                        <Image
                            src={producto.pro_url_foto}
                            alt={producto.pro_nom}
                            className="h-full w-full object-cover"
                            width={120}
                            height={120}
                            sizes={IMAGE_SIZES.productCardSquare}
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center">
                            <Package size={32} className="text-[var(--lp-color-icon-muted)]" />
                        </div>
                    )}

                    {isSelected && (
                        <div className="absolute inset-0 flex items-center justify-center bg-[var(--rose)]/60">
                            <div className="rounded-full bg-white p-2 shadow-lg">
                                <Check size={20} className="text-[var(--rose)]" />
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex min-w-0 flex-col gap-1">
                    <h3
                        className={cn(
                            'break-words text-sm font-semibold leading-tight',
                            isSelected ? 'text-[var(--rose)]' : 'text-[var(--lp-color-text)]'
                        )}
                    >
                        {producto.pro_nom}
                    </h3>

                    <p
                        className={cn(
                            'min-h-[1.25rem] text-sm font-bold tabular-nums',
                            isSelected
                                ? 'text-[var(--rose)]'
                                : 'text-[var(--lp-color-text-secondary)]',
                            !producto.pro_puntos_canje && 'invisible'
                        )}
                        aria-hidden={!producto.pro_puntos_canje}
                    >
                        {producto.pro_puntos_canje
                            ? `${producto.pro_puntos_canje.toLocaleString()} puntos`
                            : '0 puntos'}
                    </p>
                </div>
            </div>
        </button>
    );
}

export const ProductoCard = memo(ProductoCardInner);
ProductoCard.displayName = 'ProductoCard';
