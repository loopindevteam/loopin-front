import type { CommerceFormValues } from './commerceFormSchema';
import type { SucursalUpdateRequest } from '@/types/domain/commerce';

export function mapCommerceFormValues(
    values: CommerceFormValues,
    options?: { actualizacion_masiva_productos?: boolean }
): SucursalUpdateRequest {
    const hasCoords =
        typeof values.suc_lat === 'number' &&
        Number.isFinite(values.suc_lat) &&
        typeof values.suc_lng === 'number' &&
        Number.isFinite(values.suc_lng);

    // Backend: if any of suc_dir/lat/lng is sent, all three are required.
    // Without a pin, omit the location trio so the previous server values are kept.
    return {
        suc_nom: values.suc_nom.trim(),
        suc_cel: values.suc_cel.trim(),
        rub_id: values.rub_id,
        loc_id: values.loc_id,
        suc_relacion_puntos: values.suc_relacion_puntos,
        suc_color: values.suc_color,
        ...(hasCoords
            ? {
                  suc_dir: values.suc_dir.trim(),
                  suc_lat: values.suc_lat!,
                  suc_lng: values.suc_lng!,
              }
            : {}),
        ...(options?.actualizacion_masiva_productos !== undefined
            ? { actualizacion_masiva_productos: options.actualizacion_masiva_productos }
            : {}),
    };
}
