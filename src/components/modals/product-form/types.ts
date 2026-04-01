import { Product } from '@/types/product';

export type SelectOption = {
    value: number;
    label: string;
};

export interface ProductoForEdit extends Product {
    pro_tip_id?: number;
}

export interface ProductUpdatePayload {
    data: {
        pro_nom: string;
        pro_tip_id: number;
        cat_tip_id: number;
        pro_tyc: string;
        pro_activo: number;
        pro_puntos_canje: number;
        pro_cantidad_disp: number;
    };
    foto?: File;
}

export interface ProductoFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: globalThis.FormData | ProductUpdatePayload) => Promise<void>;
    producto?: ProductoForEdit;
    isLoading?: boolean;
}
