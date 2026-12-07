import { z } from 'zod';
import { LIMITS, maxLengthMessage } from '@/lib/validation/limits';
import { PRODUCTO_FISICO_ID } from './constants';

export const PRODUCT_POINTS_REQUIRED_MESSAGE =
    'Indicá cuántos puntos cuesta canjear el producto: tiene que ser al menos 1';
export const PRODUCT_STOCK_REQUIRED_MESSAGE = 'Ingresá la cantidad disponible';

export const productoSchema = z
    .object({
        pro_nom: z
            .string()
            .min(2, 'El nombre debe tener al menos 2 caracteres')
            .max(LIMITS.productName, maxLengthMessage('El nombre', LIMITS.productName)),
        pro_tip_id: z.number().min(1, 'Debe seleccionar un tipo de producto'),
        // `valueAsNumber` manda NaN cuando el input queda vacío.
        pro_puntos_canje: z
            .number({ invalid_type_error: PRODUCT_POINTS_REQUIRED_MESSAGE })
            .min(0, 'Los puntos no pueden ser negativos')
            .max(99999, 'Los puntos no pueden exceder 99,999')
            .optional(),
        pro_cantidad_disp: z
            .number({ invalid_type_error: PRODUCT_STOCK_REQUIRED_MESSAGE })
            .min(0, 'La cantidad no puede ser negativa')
            .max(9999, 'La cantidad no puede exceder 9,999')
            .optional(),
        pro_tyc: z
            .string()
            .optional()
            .refine(
                (val) => {
                    if (val && val.trim().length > 0) {
                        return val.length >= 5 && val.length <= LIMITS.productTerms;
                    }
                    return true;
                },
                {
                    message: `Los términos y condiciones deben tener entre 5 y ${LIMITS.productTerms} caracteres`,
                }
            ),
        pro_activo: z
            .number()
            .min(0, 'Debe seleccionar un estado válido')
            .max(1, 'Debe seleccionar un estado válido'),
        foto: z
            .any()
            .optional()
            .refine((files) => {
                if (!files || files.length === 0) return true;
                return files[0]?.size <= 5000000;
            }, 'El archivo debe ser menor a 5MB')
            .refine((files) => {
                if (!files || files.length === 0) return true;
                return ['image/png', 'image/jpeg', 'image/jpg'].includes(files[0]?.type);
            }, 'Solo se permiten archivos PNG y JPG'),
    })
    .superRefine((data, ctx) => {
        if (data.pro_tip_id !== PRODUCTO_FISICO_ID) return;
        // Mismo mínimo que el back (PRODUCT_POINTS_REQUIRED): el de cumpleaños queda en 0.
        if (data.pro_puntos_canje === undefined || data.pro_puntos_canje < 1) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['pro_puntos_canje'],
                message: PRODUCT_POINTS_REQUIRED_MESSAGE,
            });
        }
        if (data.pro_cantidad_disp === undefined) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['pro_cantidad_disp'],
                message: PRODUCT_STOCK_REQUIRED_MESSAGE,
            });
        }
    });

export type ProductFormValues = z.infer<typeof productoSchema>;
