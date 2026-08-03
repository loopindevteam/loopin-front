"use client";
import React, { memo } from 'react';
import { Package, Check } from 'lucide-react';
import { Product } from '@/types/product';
import Image from 'next/image';
import { IMAGE_SIZES } from '@/lib/next-image/imageSizes';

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
            className={`relative w-full h-full min-h-0 text-left cursor-pointer transition-shadow duration-200 ${
                isSelected ? 'rounded-xl shadow-lg' : 'hover:shadow-md'
            } ${className}`}
            onClick={handleClick}
        >
            <div
                className={`relative bg-[var(--lp-color-surface)] rounded-[var(--lp-radius-lg)] border-2 p-3 sm:p-4 h-full min-h-0 flex flex-col overflow-hidden ${
                    isSelected
                        ? 'border-[var(--rose)] ring-2 ring-[var(--rose)] ring-offset-0'
                        : 'border-[var(--lp-color-border)] hover:border-[var(--rose)]'
                }`}
            >
                {isSelected && (
                    <div className="absolute top-2 right-2 z-10 bg-[var(--rose)] text-white rounded-full p-1 shadow-md">
                        <Check size={14} aria-hidden />
                    </div>
                )}

                <div className="relative mb-2 sm:mb-3 bg-[var(--lp-color-surface-subtle)] rounded-[var(--lp-radius-sm)] overflow-hidden aspect-square shrink-0">
                    {producto.pro_url_foto ? (
                        <Image
                            src={producto.pro_url_foto}
                            alt={producto.pro_nom}
                            className="w-full h-full object-cover"
                            width={120}
                            height={120}
                            sizes={IMAGE_SIZES.productCardSquare}
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center">
                            <Package size={32} className="text-[var(--lp-color-icon-muted)]" />
                        </div>
                    )}

                    {isSelected && (
                        <div className="absolute inset-0 bg-[var(--rose)]/60 flex items-center justify-center">
                            <div className="bg-white rounded-full p-2 shadow-lg">
                                <Check size={20} className="text-[var(--rose)]" />
                            </div>
                        </div>
                    )}
                </div>

                <div className="space-y-1 shrink-0 min-w-0">
                    <h3
                        className={`font-semibold text-sm leading-tight line-clamp-2 ${
                            isSelected ? 'text-[var(--rose)]' : 'text-[var(--lp-color-text)]'
                        }`}
                    >
                        {producto.pro_nom}
                    </h3>

                    {producto.pro_puntos_canje ? (
                        <p
                            className={`text-sm font-bold ${
                                isSelected ? 'text-[var(--rose)]' : 'text-[var(--lp-color-text-secondary)]'
                            }`}
                        >
                            {producto.pro_puntos_canje.toLocaleString()} puntos
                        </p>
                    ) : null}
                </div>
            </div>
        </button>
    );
}

export const ProductoCard = memo(ProductoCardInner);
ProductoCard.displayName = 'ProductoCard';
