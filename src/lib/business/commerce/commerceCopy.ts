import { PUBLICATION_STATUS_LABELS } from '@/lib/business/publication/productPublicationCopy';

export const COMMERCE_PAGE = {
    editTitle: 'Información del comercio',
    editSubtitle: 'Datos principales del establecimiento',
    editButton: 'Editar',
    saveButton: 'Guardar cambios',
    savingButton: 'Guardando...',
    cancelButton: 'Cancelar',
    saveSuccess: 'Comercio actualizado. Quedó en revisión de publicación.',
    saveError: 'No se pudo actualizar el comercio',
    pendingReviewError:
        'Ya hay una solicitud de publicación del comercio en revisión. Esperá la resolución antes de volver a editar.',
    publicationBadge: {
        ...PUBLICATION_STATUS_LABELS,
        unknown: 'Estado desconocido',
    },
} as const;

export const RELACION_PUNTOS_MODAL = {
    title: 'Actualizar relación de puntos',
    body: 'Cambiaste la relación de puntos del comercio. ¿Querés recalcular los puntos de todos los productos activos con el nuevo valor?',
    confirmMass: 'Sí, actualizar productos',
    confirmPartial: 'No, solo guardar comercio',
    cancel: 'Cancelar',
} as const;
