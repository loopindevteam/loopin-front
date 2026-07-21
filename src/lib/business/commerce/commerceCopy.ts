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
    publicationStatusHint: {
        under_review:
            'Tu comercio está en revisión. Cuando se apruebe, aparecerá en listados públicos.',
        rejected:
            'La solicitud fue rechazada. Editá los datos y volvé a enviarlo a revisión desde el banner.',
        not_published:
            'El comercio aún no está publicado. Enviálo a revisión desde el banner superior.',
        published: 'Tu comercio está publicado y visible en listados públicos.',
        unknown: 'No pudimos determinar el estado de publicación del comercio.',
    },
    brandColorLabel: 'Color de marca',
    brandColorHint:
        'Se usa en la página del comercio y en las credenciales de tus clientes. Blanco o negro se reemplazan por el color Loopin.',
} as const;

export const RELACION_PUNTOS_MODAL = {
    title: 'Actualizar relación de puntos',
    body: 'Cambiaste la relación de puntos del comercio. ¿Querés recalcular los puntos de todos los productos activos con el nuevo valor?',
    confirmMass: 'Sí, actualizar productos',
    confirmPartial: 'No, solo guardar comercio',
    cancel: 'Cancelar',
} as const;
