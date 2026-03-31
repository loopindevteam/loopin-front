import { Product } from "./product";

export interface CuponModalStep1Props {
    isOpen: boolean;
    onClose: () => void;
    onSelectTipo: (tipo: 'promocion' | 'puntos') => void;
}

export interface CuponModalStep2ProductosProps {
    isOpen: boolean;
    onClose: () => void;
    onBack: () => void;
    onNext: (producto: Product) => void;
    productos: Product[];
    isLoading?: boolean;
    stepBadge?: string;
    stepSubtitle?: string;
    emptyListHint?: string;
}

export interface CuponModalStep3PromocionProps {
    isOpen: boolean;
    onClose: () => void;
    onBack: () => void;
    onSubmit: (data: CreateCuponPromocionFormData) => Promise<void>;
    productoSeleccionado: Product | null;
    isLoading?: boolean;
    stepBadge?: string;
}

// Formulario final para crear cupón promocional
export interface CreateCuponPromocionFormData {
    pro_id: number;
    cod_prom_nom: string;
    cod_prom_desc: string;
    cod_prom_fecha_expiracion: string;
    cod_prom_uso_max: number;
    cod_prom_tyc?: string;
}

// Estados del modal
export type CuponModalState =
    | 'none'
    | 'step1'
    | 'step2-promo-tipo'
    | 'step2-productos'
    | 'step3-promocion'
    | 'step2-puntos';