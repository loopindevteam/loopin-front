import type { Sucursal } from '@/types/sucursal';
import type { CommerceFormValues } from './commerceFormSchema';
import {
    isNeutralBrandColor,
    LOOPIN_BRAND_COLOR,
    parseBrandHex,
} from '@/lib/business/brand';

export interface EncargadoSucursalDisplay extends Sucursal {
    rub_id?: number;
    rub_nom?: string;
    loc_id?: number;
    loc_nom?: string;
    pro_id?: number;
}

export function mapCommerceFormDefaults(
    data: EncargadoSucursalDisplay | null | undefined
): CommerceFormValues {
    const relacion = Number(data?.suc_relacion_puntos);
    const parsedColor = parseBrandHex(data?.suc_color);
    return {
        suc_nom: data?.suc_nom?.trim() ?? '',
        suc_dir: data?.suc_dir?.trim() ?? '',
        suc_cel: data?.suc_cel?.trim() ?? '',
        rub_id: data?.rub_id && data.rub_id > 0 ? data.rub_id : 0,
        loc_id: data?.loc_id && data.loc_id > 0 ? data.loc_id : 0,
        suc_relacion_puntos: Number.isFinite(relacion) && relacion > 0 ? relacion : 1,
        suc_color:
            parsedColor && !isNeutralBrandColor(parsedColor)
                ? parsedColor
                : LOOPIN_BRAND_COLOR,
        suc_lat:
            typeof data?.suc_lat === 'number' && Number.isFinite(data.suc_lat)
                ? data.suc_lat
                : null,
        suc_lng:
            typeof data?.suc_lng === 'number' && Number.isFinite(data.suc_lng)
                ? data.suc_lng
                : null,
    };
}
