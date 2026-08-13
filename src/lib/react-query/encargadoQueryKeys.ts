/** Claves React Query compartidas del panel encargado (lectura de cache, invalidación). */
export const encargadoQueryKeys = {
    productosSucursal: ['productos', 'sucursal'] as const,
    comprasHistorial: ['compras-historial'] as const,
    sidebarCounts: ['encargado', 'sidebar-counts'] as const,
} as const;
