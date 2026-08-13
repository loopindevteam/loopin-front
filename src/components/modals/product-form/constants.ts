import { SelectOption } from './types';

export const PRODUCTO_FISICO_ID = 1 as const;
export const SIN_TERMINOS = 'Sin términos y condiciones';

export const PRODUCT_FORM_DEFAULT_VALUES = {
    pro_nom: '',
    pro_puntos_canje: 0,
    pro_cantidad_disp: 0,
    pro_tyc: '',
    pro_tip_id: PRODUCTO_FISICO_ID,
    pro_activo: 1
};

export const ESTADO_OPTIONS: SelectOption[] = [
    { value: 0, label: 'Inactivo' },
    { value: 1, label: 'Activo' }
];
