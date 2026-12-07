import type { PublicationStatus } from '@/types/domain/publication';

/** Glosario UI canónico de estados de publicación (nunca “Aprobado”). */
export const PUBLICATION_STATUS_LABELS: Record<PublicationStatus, string> = {
    not_published: 'No publicado',
    under_review: 'En revisión',
    published: 'Publicado',
    rejected: 'Rechazado',
};

/** Labels en tabla/form de producto (`not_published` → Borrador). */
export const PRODUCT_PUBLICATION_LABELS: Record<PublicationStatus, string> = {
    ...PUBLICATION_STATUS_LABELS,
    not_published: 'Borrador',
};

export const PRODUCT_PUBLICATION_REASONS = {
    inactive: 'Activá el producto antes de enviarlo a revisión.',
    alreadyPublished: 'El producto ya está publicado.',
    underReview: 'El producto ya está en revisión.',
    saveBeforePublish: 'Guardá los cambios antes de enviar a revisión.',
    editResetsDraft:
        'Al guardar, el producto vuelve a borrador y vas a tener que enviarlo a revisión de nuevo.',
    publishConfirmTitle: 'Mandar a revisión',
    publishConfirmMessage:
        'Tu producto será revisado por un moderador para publicarlo. ¿Querés continuar?',
    publishSuccess: 'Producto enviado a revisión',
    planLimitReached: 'Alcanzaste el límite de productos publicados de tu plan.',
    createDraft: 'Crear borrador',
    createAndPublish: 'Crear y enviar a revisión',
    sendToReview: 'Mandar a revisión',
    draftSavedPublishFromTable:
        'Producto guardado como borrador. Mandalo a revisión desde la tabla.',
    draftSavedPublishFailed:
        'El producto quedó guardado como borrador, pero no se pudo enviar a revisión.',
    editConflict:
        'No se puede editar: el producto está en revisión o tiene una solicitud pendiente.',
    imageTooLarge:
        'La imagen es demasiado grande. Probá con una de menor tamaño (máx. ~5 MB).',
    mutationFailed: 'No se pudo guardar el producto. Intentá de nuevo.',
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
