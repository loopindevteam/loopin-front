import { PRODUCTO_FISICO_ID, SIN_TERMINOS } from './constants';
import { ProductFormValues } from './schema';
import { ProductUpdatePayload } from './types';

export const getFinalTerms = (hasCustomTerms: boolean, value?: string): string => {
    return hasCustomTerms && value ? value : SIN_TERMINOS;
};

export const buildCreatePayload = (data: ProductFormValues, finalTerms: string): globalThis.FormData => {
    const formData = new FormData();

    formData.append('pro_nom', data.pro_nom);
    formData.append('pro_tip_id', String(PRODUCTO_FISICO_ID));
    formData.append('pro_tyc', finalTerms);
    formData.append('pro_puntos_canje', (data.pro_puntos_canje ?? 0).toString());
    formData.append('pro_cantidad_disp', (data.pro_cantidad_disp ?? 0).toString());
    formData.append('foto', data.foto[0]);

    return formData;
};

export const buildUpdatePayload = (
    data: ProductFormValues,
    finalTerms: string,
    currentActivo: number,
    catTipId: number
): ProductUpdatePayload => {
    const hasNewPhoto = data.foto && data.foto.length > 0;

    return {
        data: {
            pro_nom: data.pro_nom,
            pro_tip_id: PRODUCTO_FISICO_ID,
            cat_tip_id: catTipId,
            pro_tyc: finalTerms,
            pro_activo: currentActivo === 1 ? 1 : data.pro_activo,
            pro_puntos_canje: data.pro_puntos_canje ?? 0,
            pro_cantidad_disp: data.pro_cantidad_disp ?? 0
        },
        foto: hasNewPhoto ? data.foto[0] : undefined
    };
};
