export const ADMIN_MODERATION_COPY = {
    comercios: {
        title: 'Moderación de comercios',
        subtitle: 'Solicitudes de publicación de comercios en revisión',
        empty: 'No hay comercios en revisión.',
    },
    productos: {
        title: 'Moderación de productos',
        subtitle: 'Solicitudes de publicación de productos en revisión',
        empty: 'No hay productos en revisión.',
    },
    filters: {
        searchPlaceholder: 'Buscar por nombre o ID…',
        onlyManual: 'Solo revisión manual',
        loadMore: 'Ver más',
        loadingMore: 'Cargando…',
    },
    detail: {
        title: 'Detalle de solicitud',
        open: 'Ver detalle',
        content: 'Contenido enviado',
        close: 'Cerrar',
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
export const ADMIN_STATUS_UNDER_REVIEW = 10 as const;
