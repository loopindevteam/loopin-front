'use client';

import type { Product } from '@/types/product';
import {
    resolveProductPublicationState,
    type ProductPublicationTone,
} from '@/lib/business/publication';

interface ProductPublicationBadgeProps {
    product: Pick<Product, 'pro_est' | 'pro_activo'>;
    className?: string;
}

const TONE_CLASSES: Record<ProductPublicationTone, string> = {
    neutral: 'bg-gray-100 text-gray-700 border-gray-200',
    info: 'bg-sky-50 text-sky-800 border-sky-200',
    success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    warning: 'bg-amber-50 text-amber-800 border-amber-200',
    error: 'bg-red-50 text-red-700 border-red-200',
};

export default function ProductPublicationBadge({
    product,
    className = '',
}: ProductPublicationBadgeProps) {
    const state = resolveProductPublicationState(product);

    return (
        <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${TONE_CLASSES[state.tone]} ${className}`}
            title={state.canPublishReason ?? state.label}
        >
            {state.label}
        </span>
    );
}
