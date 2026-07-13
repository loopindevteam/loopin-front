import type {
    CodigoPromocional,
    CodigoPuntos,
    CuponView,
    EstadoCupon,
    TipoCuponView,
} from '@/types/codigos';

export function unifyCupones(
    cuponesPromocionales: CodigoPromocional[],
    cuponesPuntos: CodigoPuntos[]
): CuponView[] {
    const promocionales: CuponView[] = cuponesPromocionales.map((cupon) => ({
        id: cupon.cod_prom_publico,
        cod_id: cupon.cod_prom_id ?? undefined,
        tipo: 'promocional' as const,
        codigo_publico: cupon.cod_prom_publico,
        fecha_emision: cupon.cod_prom_fecha_emision,
        fecha_expiracion: cupon.cod_prom_fecha_expiracion,
        uso_maximo: cupon.cod_prom_uso_max,
        estado: cupon.est_cod_nom as EstadoCupon,
        producto_nombre: cupon.pro_nom,
    }));

    const puntos: CuponView[] = cuponesPuntos.map((cupon) => ({
        id: cupon.cod_pun_publico,
        cod_id: cupon.cod_pun_id,
        tipo: 'puntos' as const,
        codigo_publico: cupon.cod_pun_publico,
        fecha_emision: cupon.cod_pun_fecha_emision,
        fecha_expiracion: cupon.cod_pun_fecha_expiracion,
        uso_maximo: cupon.cod_pun_uso_max,
        estado: cupon.est_cod_nom as EstadoCupon,
        cantidad_puntos: cupon.cod_pun_cant,
    }));

    return [...promocionales, ...puntos].toSorted(
        (a, b) => new Date(b.fecha_emision).getTime() - new Date(a.fecha_emision).getTime()
    );
}

export function filterCuponesByTipo(
    cupones: CuponView[],
    tipoVista: TipoCuponView
): CuponView[] {
    if (tipoVista === 'todos') return cupones;
    return cupones.filter((c) => c.tipo === tipoVista);
}

export function cuponSearchFields(cupon: CuponView): (string | undefined | null)[] {
    return [cupon.codigo_publico, cupon.producto_nombre, cupon.estado];
}

export function cuponCategoryId(
    cupon: CuponView,
    productCatByName: Record<string, number>
): number | undefined {
    if (!cupon.producto_nombre) return undefined;
    return productCatByName[cupon.producto_nombre];
}
