export const ACCOUNT_STATUS_COPY = {
    publication: {
        under_review: 'Comercio en revisión',
        rejected: 'Comercio rechazado — no aparece en listados públicos',
        not_published: 'Comercio no publicado — no aparece en listados públicos',
        published: 'Comercio publicado',
        unknown: 'Estado del comercio',
    },
    billing: {
        suspended: 'Cuenta suspendida para listados públicos',
        notCompliant: 'Límites del plan excedidos',
        ok: 'Cuenta al día',
    },
    cta: {
        /** Estado de publicación del comercio → config (tab Negocio). */
        viewRequest: 'Ver solicitud',
        plan: 'Ver plan',
        republish: 'Enviar a revisión',
    },
} as const;

/** Anchor on CommerceEditForm publication status block. */
export const COMMERCE_PUBLICATION_STATUS_ID = 'commerce-publication-status';

/** Config negocio tab + scroll to publication status. */
export const COMMERCE_PUBLICATION_STATUS_HREF =
    `/res/config#${COMMERCE_PUBLICATION_STATUS_ID}` as const;

/** Shared visual height with the plan strip so stacked banners touch exactly. */
export const ACCOUNT_STATUS_STRIP_HEIGHT = '3rem';

/** Short labels for sidebar chip next to plan name. */
export const SIDEBAR_PUBLICATION_CHIP = {
    under_review: 'En revisión',
    rejected: 'Rechazado',
    not_published: 'No publicado',
    published: 'Publicado',
    unknown: null,
} as const;

export function scrollToCommercePublicationStatus(
    behavior: ScrollBehavior = 'smooth'
): boolean {
    if (typeof document === 'undefined') return false;
    const el = document.getElementById(COMMERCE_PUBLICATION_STATUS_ID);
    if (!el) return false;
    el.scrollIntoView({ behavior, block: 'start' });
    return true;
}

