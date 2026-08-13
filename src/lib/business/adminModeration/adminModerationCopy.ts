export const ADMIN_MODERATION_COPY = {
    comercios: {
        title: 'Moderación de comercios',
        subtitle: 'Solicitudes de publicación de comercios',
        emptyUnderReview:
            'No hay comercios en revisión. La mayoría se resuelve sola; probá otros estados.',
        emptyPublished: 'No hay solicitudes de comercios publicadas.',
        emptyRejected: 'No hay solicitudes de comercios rechazadas.',
        emptyNotPublished: 'No hay solicitudes de comercios no publicadas.',
        emptyAll: 'No hay solicitudes de comercios.',
    },
    productos: {
        title: 'Moderación de productos',
        subtitle: 'Solicitudes de publicación de productos',
        emptyUnderReview:
            'No hay productos en revisión. La mayoría se resuelve sola; probá otros estados.',
        emptyPublished: 'No hay solicitudes de productos publicadas.',
        emptyRejected: 'No hay solicitudes de productos rechazadas.',
        emptyNotPublished: 'No hay solicitudes de productos no publicadas.',
        emptyAll: 'No hay solicitudes de productos.',
    },
    filters: {
        searchPlaceholder: 'Buscar por nombre o ID…',
        statusLabel: 'Estado',
        reviewLabel: 'Revisión',
        reviewAll: 'Todas',
        onlyManual: 'Solo revisión manual',
        status: {
            under_review: 'En revisión',
            published: 'Publicado',
            rejected: 'Rechazado',
            not_published: 'No publicado',
            all: 'Todas',
        },
    },
    detail: {
        title: 'Detalle de solicitud',
        open: 'Ver detalle',
        content: 'Contenido enviado',
        close: 'Cerrar',
        status: 'Estado',
        points: 'Puntos',
        stock: 'Stock',
        address: 'Dirección',
        phone: 'Celular',
        locality: 'Localidad',
        category: 'Rubro',
    },
    badges: {
        manualReview: 'Revisión manual',
    },
    actions: {
        approve: 'Aprobar',
        reject: 'Rechazar',
        approveConfirmTitle: 'Aprobar solicitud',
        approveConfirmMessage: '¿Confirmás la aprobación de esta solicitud?',
        rejectTitle: 'Rechazar solicitud',
        rejectMessage: 'Podés dejar un comentario opcional para el solicitante.',
        rejectConfirm: 'Rechazar',
        commentLabel: 'Comentario (opcional)',
        commentPlaceholder: 'Motivo del rechazo…',
    },
    toasts: {
        approved: 'Solicitud aprobada',
        rejected: 'Solicitud rechazada',
        limit409:
            'No se pudo aprobar: el comercio alcanzó el límite de productos publicados de su plan.',
        feature403:
            'No se pudo aprobar: la funcionalidad no está disponible en el plan del comercio.',
        error: 'No se pudo completar la acción',
    },
    columns: {
        id: 'ID',
        subject: 'Asunto',
        business: 'Negocio',
        branch: 'Sucursal',
        status: 'Estado',
        requestedAt: 'Solicitado',
        actions: 'Acciones',
    },
    nav: {
        title: 'Admin',
        comercios: 'Comercios',
        productos: 'Productos',
        logout: 'Cerrar sesión',
    },
} as const;

export const ADMIN_PUBLICATION_TYPE_COMMERCE = 1 as const;
export const ADMIN_PUBLICATION_TYPE_PRODUCT = 2 as const;
export const ADMIN_STATUS_PUBLISHED = 9 as const;
export const ADMIN_STATUS_UNDER_REVIEW = 10 as const;
export const ADMIN_STATUS_REJECTED = 11 as const;
export const ADMIN_STATUS_NOT_PUBLISHED = 12 as const;

export type AdminStatusFilter =
    | 'under_review'
    | 'published'
    | 'rejected'
    | 'not_published'
    | 'all';
