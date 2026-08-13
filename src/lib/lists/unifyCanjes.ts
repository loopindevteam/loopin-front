import type {
    CanjeUnificado,
    HistorialCanjeEncargado,
    HistorialCanjePromocion,
    HistorialCanjePuntos,
    TipoHistorialCanje,
} from '@/types/canje';

export function unifyCanjesForVista(
    vista: TipoHistorialCanje,
    canjesEncargado: HistorialCanjeEncargado[],
    canjesPromocion: HistorialCanjePromocion[],
    canjesPuntos: HistorialCanjePuntos[]
): CanjeUnificado[] {
    let todosLosCanjes: CanjeUnificado[] = [];

    if (vista === 'encargado' || vista === 'cliente') {
        todosLosCanjes = [
            ...todosLosCanjes,
            ...canjesEncargado.map((canje) => ({
                id: `enc_${canje.can_nro_ticket}_${canje.can_fecha_canje}`,
                tipo: 'encargado' as const,
                fecha_canje: canje.can_fecha_canje,
                nro_ticket: canje.can_nro_ticket,
                codigo_publico: canje.cod_publico ?? '',
                usu_dni: canje.usu_dni,
                producto_nombre: canje.pro_nom,
                encargado_nombre: `${canje.es_nom} ${canje.es_ape}`,
            })),
        ];
    }

    if (vista === 'promocion') {
        todosLosCanjes = [
            ...todosLosCanjes,
            ...canjesPromocion.map((canje) => ({
                id: `prom_${canje.can_prom_nro_ticket}_${canje.can_prom_fecha_canje}`,
                tipo: 'promocion' as const,
                fecha_canje: canje.can_prom_fecha_canje,
                nro_ticket: canje.can_prom_nro_ticket,
                codigo_publico: canje.cod_prom_publico,
                usu_dni: canje.usu_dni,
                producto_nombre: canje.cod_prom_nom,
                encargado_nombre: `${canje.es_nom} ${canje.es_ape}`,
            })),
        ];
    }

    if (vista === 'puntos') {
        todosLosCanjes = [
            ...todosLosCanjes,
            ...canjesPuntos.map((canje) => ({
                id: `pun_${canje.cod_pun_publico}_${canje.can_pun_fecha_canje}`,
                tipo: 'puntos' as const,
                fecha_canje: canje.can_pun_fecha_canje,
                codigo_publico: canje.cod_pun_publico,
                usu_dni: canje.usu_dni,
            })),
        ];
    }

    return todosLosCanjes.toSorted(
        (a, b) => new Date(b.fecha_canje).getTime() - new Date(a.fecha_canje).getTime()
    );
}

export function canjeSearchFields(canje: CanjeUnificado): (string | undefined | null)[] {
    return [canje.codigo_publico, canje.producto_nombre, canje.usu_dni, canje.nro_ticket];
}

export function canjeCategoryId(
    canje: CanjeUnificado,
    productCatByName: Record<string, number>
): number | undefined {
    if (!canje.producto_nombre) return undefined;
    return productCatByName[canje.producto_nombre];
}
