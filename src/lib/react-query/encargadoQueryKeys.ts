/** Claves React Query compartidas del panel encargado (lectura de cache, invalidación). */
export const encargadoQueryKeys = {
    productosSucursal: ['productos', 'sucursal'] as const,
    comprasHistorial: ['compras-historial'] as const,
} as const;
