import type { PublicationStatus } from '@/types/domain/publication';

export const PRODUCT_PUBLICATION_LABELS: Record<PublicationStatus, string> = {
    not_published: 'Borrador',
    under_review: 'En revisión',
    published: 'Publicado',
    rejected: 'Rechazado',
};

export const PRODUCT_PUBLICATION_REASONS = {
    inactive: 'Activá el producto antes de enviarlo a revisión.',
    alreadyPublished: 'El producto ya está publicado.',
    underReview: 'El producto ya está en revisión.',
    saveBeforePublish: 'Guardá los cambios antes de enviar a revisión.',
    editResetsDraft:
        'Al guardar, el producto vuelve a borrador y deberás enviarlo a revisión de nuevo.',
    publishConfirmTitle: 'Enviar a revisión',
    publishConfirmMessage:
        'Se enviará a moderación automática. ¿Querés continuar?',
    publishSuccess: 'Producto enviado a revisión',
    planLimitReached: 'Alcanzaste el límite de productos publicados de tu plan.',
    createDraft: 'Crear borrador',
    createAndPublish: 'Crear y enviar a revisión',
    draftSavedPublishFromTable:
        'Producto guardado como borrador. Enviá a revisión desde la tabla.',
    draftSavedPublishFailed:
        'El producto quedó guardado como borrador, pero no se pudo enviar a revisión.',
} as const;

export type ProductPublicationTone =
    | 'neutral'
    | 'info'
    | 'success'
    | 'warning'
    | 'error';

export const PRODUCT_PUBLICATION_TONE: Record<PublicationStatus, ProductPublicationTone> = {
    not_published: 'neutral',
    under_review: 'info',
    published: 'success',
    rejected: 'error',
};
