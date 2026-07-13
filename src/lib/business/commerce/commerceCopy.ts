export const COMMERCE_PAGE = {
    editTitle: 'Información del comercio',
    editSubtitle: 'Datos principales del establecimiento',
    editButton: 'Editar',
    saveButton: 'Guardar cambios',
    savingButton: 'Guardando...',
    cancelButton: 'Cancelar',
    saveSuccess: 'Comercio actualizado correctamente',
    saveError: 'No se pudo actualizar el comercio',
    missingPrefillHint:
        'Si celular o localidad no aparecen cargados, completalos y guardá. El backend aún no los devuelve en la consulta inicial.',
} as const;

export const RELACION_PUNTOS_MODAL = {
    title: 'Actualizar relación de puntos',
    body: 'Cambiaste la relación de puntos del comercio. ¿Querés recalcular los puntos de todos los productos activos con el nuevo valor?',
    confirmMass: 'Sí, actualizar productos',
    confirmPartial: 'No, solo guardar comercio',
    cancel: 'Cancelar',
} as const;
