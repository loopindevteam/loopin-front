import { z } from 'zod';
import { PRODUCTO_FISICO_ID } from './constants';

export const productoSchema = z
    .object({
        pro_nom: z
            .string()
            .min(2, 'El nombre debe tener al menos 2 caracteres')
            .max(100, 'El nombre no puede exceder 100 caracteres'),
        pro_tip_id: z.number().min(1, 'Debe seleccionar un tipo de producto'),
        pro_puntos_canje: z
            .number()
            .min(0, 'Los puntos no pueden ser negativos')
            .max(99999, 'Los puntos no pueden exceder 99,999')
            .optional(),
        pro_cantidad_disp: z
            .number()
            .min(0, 'La cantidad no puede ser negativa')
            .max(9999, 'La cantidad no puede exceder 9,999')
            .optional(),
        pro_tyc: z
            .string()
            .optional()
            .refine(
                (val) => {
                    if (val && val.trim().length > 0) {
                        return val.length >= 5 && val.length <= 500;
                    }
                    return true;
                },
                {
                    message: 'Los términos y condiciones deben tener entre 5 y 500 caracteres',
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
    .refine(
        (data) => {
            if (data.pro_tip_id === PRODUCTO_FISICO_ID) {
                return (
                    data.pro_puntos_canje !== undefined &&
                    data.pro_puntos_canje > 0 &&
                    data.pro_cantidad_disp !== undefined &&
                    data.pro_cantidad_disp >= 0
                );
            }
            return true;
        },
        {
            message: 'Puntos de canje y cantidad disponible son requeridos para productos físicos',
            path: ['pro_puntos_canje'],
        }
    );

export type ProductFormValues = z.infer<typeof productoSchema>;
