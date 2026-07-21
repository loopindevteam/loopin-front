import { TipoProducto } from '@/types/product';
import { PRODUCTO_FISICO_ID, SIN_TERMINOS } from './constants';
import { ProductFormValues } from './schema';
import { ProductUpdatePayload, SelectOption } from './types';

export const toTipoProductoOptions = (tiposProducto: TipoProducto[]): SelectOption[] => {
    return tiposProducto.map((tipo) => ({
        value: tipo.pro_tip_id,
        label: tipo.pro_tip_nom
            .split(' ')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(' '),
    }));
};

export const getFinalTerms = (hasCustomTerms: boolean, value?: string): string => {
    return hasCustomTerms && value ? value : SIN_TERMINOS;
};

export const isProductoFisico = (proTipId: number): boolean => proTipId === PRODUCTO_FISICO_ID;

export const buildCreatePayload = (data: ProductFormValues, finalTerms: string): globalThis.FormData => {
    const formData = new FormData();
    const esFisico = isProductoFisico(data.pro_tip_id);

    formData.append('pro_nom', data.pro_nom);
    formData.append('pro_tip_id', data.pro_tip_id.toString());
    formData.append('pro_tyc', finalTerms);
    formData.append('pro_puntos_canje', esFisico ? (data.pro_puntos_canje ?? 0).toString() : '0');
    formData.append('pro_cantidad_disp', esFisico ? (data.pro_cantidad_disp ?? 0).toString() : '0');
    formData.append('foto', data.foto[0]);

    return formData;
};

export const buildUpdatePayload = (
    data: ProductFormValues,
    finalTerms: string,
    currentActivo: number,
    catTipId: number
): ProductUpdatePayload => {
    const esFisico = isProductoFisico(data.pro_tip_id);
    const hasNewPhoto = data.foto && data.foto.length > 0;

    return {
        data: {
            pro_nom: data.pro_nom,
            pro_tip_id: data.pro_tip_id,
            cat_tip_id: catTipId,
            pro_tyc: finalTerms,
            pro_activo: currentActivo === 1 ? 1 : data.pro_activo,
            pro_puntos_canje: esFisico ? (data.pro_puntos_canje ?? 0) : 0,
            pro_cantidad_disp: esFisico ? (data.pro_cantidad_disp ?? 0) : 0,
        },
        foto: hasNewPhoto ? data.foto[0] : undefined,
    };
};
