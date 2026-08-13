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

// DESIGN.md §10.2 Badge: neutral es .lp-badge sin modificador, el resto
// son .lp-badge--{success,warning,danger,info}. "error" del dominio →
// "danger" del design system (mismo tono, nombre distinto).
const TONE_CLASSES: Record<ProductPublicationTone, string> = {
    neutral: '',
    info: 'lp-badge--info',
    success: 'lp-badge--success',
    warning: 'lp-badge--warning',
    error: 'lp-badge--danger',
};

export default function ProductPublicationBadge({
    product,
    className = '',
}: ProductPublicationBadgeProps) {
    const state = resolveProductPublicationState(product);

    return (
        <span
            className={`lp-badge ${TONE_CLASSES[state.tone]} ${className}`}
            title={state.canPublishReason ?? state.label}
        >
            {state.label}
        </span>
    );
}
