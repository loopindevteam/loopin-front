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
        requests: 'Ver solicitudes',
        plan: 'Ver plan',
        republish: 'Enviar a revisión',
    },
} as const;

export const ACCOUNT_STATUS_STRIP_HEIGHT = '2.75rem';

/** Short labels for sidebar chip next to plan name. */
export const SIDEBAR_PUBLICATION_CHIP = {
    under_review: 'En revisión',
    rejected: 'Rechazado',
    not_published: 'No publicado',
    published: 'Publicado',
    unknown: null,
} as const;
