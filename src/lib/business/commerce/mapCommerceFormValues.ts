import type { CommerceFormValues } from './commerceFormSchema';
import type { SucursalUpdateRequest } from '@/types/domain/commerce';

export function mapCommerceFormValues(
    values: CommerceFormValues,
    options?: { actualizacion_masiva_productos?: boolean }
): SucursalUpdateRequest {
    return {
        suc_nom: values.suc_nom.trim(),
        suc_dir: values.suc_dir.trim(),
        suc_cel: values.suc_cel.trim(),
        rub_id: values.rub_id,
        loc_id: values.loc_id,
        suc_relacion_puntos: values.suc_relacion_puntos,
        suc_color: values.suc_color,
        ...(options?.actualizacion_masiva_productos !== undefined
            ? { actualizacion_masiva_productos: options.actualizacion_masiva_productos }
            : {}),
    };
}
