import type {
    CodigoPromocional,
    CodigoPuntos,
    CuponView,
    EstadoCupon,
    TipoCuponView,
} from '@/types/codigos';
import type { CumpleEncargadoConfig } from '@/types/codigos';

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
        producto_nombre: cupon.cod_prom_nom,
        cod_prom_desc: cupon.cod_prom_desc ?? null,
        cod_prom_tyc: cupon.cod_prom_tyc ?? null,
        cod_prom_cant_def: cupon.cod_prom_cant_def ?? null,
        pro_url_foto: cupon.pro_url_foto ?? null,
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

/** Sort key for the "Contenido" column (promo name or puntos amount). */
export function cuponContenidoSortValue(cupon: CuponView): string | number {
    if (cupon.tipo === 'promocional') return cupon.producto_nombre ?? '';
    return cupon.cantidad_puntos ?? 0;
}

export function cuponSortCompare(
    a: CuponView,
    b: CuponView,
    sort: string,
    order: 'asc' | 'desc'
): number {
    let aVal: string | number | null | undefined;
    let bVal: string | number | null | undefined;

    switch (sort) {
        case 'contenido':
            aVal = cuponContenidoSortValue(a);
            bVal = cuponContenidoSortValue(b);
            break;
        case 'fecha_expiracion':
        case 'fecha_emision': {
            const aTime = new Date(a[sort]).getTime();
            const bTime = new Date(b[sort]).getTime();
            aVal = Number.isFinite(aTime) ? aTime : null;
            bVal = Number.isFinite(bTime) ? bTime : null;
            break;
        }
        default: {
            const record = (value: CuponView) => value as unknown as Record<string, unknown>;
            aVal = record(a)[sort] as string | number | null | undefined;
            bVal = record(b)[sort] as string | number | null | undefined;
            break;
        }
    }

    if (aVal == null && bVal == null) return 0;
    if (aVal == null) return 1;
    if (bVal == null) return -1;
    if (aVal === bVal) return 0;
    const cmp = aVal < bVal ? -1 : 1;
    return order === 'desc' ? -cmp : cmp;
}

export function cuponCategoryId(
    cupon: CuponView,
    productCatByName: Record<string, number>
): number | undefined {
    if (!cupon.producto_nombre) return undefined;
    return productCatByName[cupon.producto_nombre];
}

/** Códigos públicos del cupón de cumpleaños (singleton) para marcar filas. */
export function buildCumpleanosCodigosPublicos(
    config: CumpleEncargadoConfig | null | undefined
): Set<string> {
    if (!config?.cod_prom_publico) return new Set();
    return new Set([config.cod_prom_publico.trim().toUpperCase()]);
}

/** Prioriza el flag `esCumpleanos` de `CuponView` si algún día se puebla desde el backend. */
export function isCuponCumpleanos(
    cupon: CuponView,
    cumpleanosCodigosPublicos: ReadonlySet<string>
): boolean {
    if (cupon.esCumpleanos) return true;
    if (cupon.tipo !== 'promocional') return false;
    return cumpleanosCodigosPublicos.has(cupon.codigo_publico.trim().toUpperCase());
}
