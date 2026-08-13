import { z } from 'zod';
import type { CursorPaginationMeta } from '@/api/cursorPagination';
import { publicationStatusIdSchema } from '@/types/domain/publication';

/** Tipo producto regalo / cumpleaños — filtro para cupón promocional cumpleaños (`pro_tip_id === 3`) */
export const PRO_TIPO_PRODUCTO_REGALO = 3;

/**
 * Cumpleaños / regalo: API usa `pro_tip_id === 3` (CUMPLEAÑOS).
 * Si falta el id (datos viejos), respaldo por `pro_tip_nom`.
 * `cat_tip_id` es categoría de negocio, no tipo de producto para este filtro.
 */
export function isProductoTipoCumpleanos(p: Product): boolean {
    if (p.pro_tip_id === PRO_TIPO_PRODUCTO_REGALO) return true;
    if (p.pro_tip_id != null && p.pro_tip_id !== PRO_TIPO_PRODUCTO_REGALO) return false;
    return p.pro_tip_nom.trim().toUpperCase() === 'CUMPLEAÑOS';
}

export interface Product {
    pro_id: number;
    suc_id: number;
    neg_id: number;
    pro_nom: string;
    pro_puntos_canje: number;
    pro_cantidad_disp: number;
    pro_url_foto: string;
    pro_activo: number;
    /** 9=publicado, 10=en revisión, 11=rechazado, 12=borrador */
    pro_est?: number;
    suc_nom: string;
    pro_tip_nom: string;
    /** 1=Físico, 2=Descuento, 3=Cumpleaños (regalo) — viene del API tipos de producto */
    pro_tip_id?: number;
    cat_tip_nom: string;
    /** Categoría de catálogo (ej. rubro); no confundir con `pro_tip_id` */
    cat_tip_id?: number;
    public_url: string;
    pro_tyc?: string;
    rub_id?: number;
}

export interface ProductoFormData {
    pro_nom: string;
    pro_puntos_canje: number;
    pro_cantidad_disp: number;
    /** Solo en alta; el update no debe enviarlo. */
    pro_tip_id?: number;
    cat_tip_id: number;
    pro_activo: boolean;
    pro_tyc: string;
}

export interface ProductoEndpoints {
    getAll: string;
    getSucursal: string;
    getById: string;
    create: string;
    update: string;
    delete: string;
    updatePhoto?: string;
}

export interface ProductoApiResponse {
    productos: Product[];
    mensaje: string;
    paginacion?: CursorPaginationMeta;
}

export const createProductResponseSchema = z.object({
    mensaje: z.string(),
    data: z.object({
        pro_id: z.number().int().positive(),
        pro_est: publicationStatusIdSchema.optional(),
        pro_nom: z.string().optional(),
    }).strict().optional(),
}).strict();

export type CreateProductResponse = z.infer<typeof createProductResponseSchema>;

// Props para tarjeta de producto
export interface ProductoCardProps {
    producto: Product;
    onSelect: (producto: Product) => void;
    isSelected?: boolean;
    className?: string;
}

// Filtros para productos
export interface ProductoFilters {
    search: string;
    categoria?: string;
}

export interface ProductoGridProps {
    productos: Product[];
    onSelectProducto: (producto: Product) => void;
    selectedProducto?: Product | null;
    filters: ProductoFilters;
    onFiltersChange: (filters: ProductoFilters) => void;
    isLoading?: boolean;
}

export interface TipoProducto {
    pro_tip_id: number;
    pro_tip_nom: string;
    pro_tip_desc: string | null;
}

export interface TipoProductoApiResponse {
    tipo_productos: TipoProducto[];
    mensaje: string;
}