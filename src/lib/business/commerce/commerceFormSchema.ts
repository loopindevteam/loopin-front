import { z } from 'zod';
import { LOOPIN_BRAND_COLOR, parseBrandHex } from '@/lib/business/brand';

const brandColorSchema = z
    .string()
    .trim()
    .transform((value) => parseBrandHex(value) ?? LOOPIN_BRAND_COLOR)
    .refine((value) => /^#[0-9A-F]{6}$/.test(value), 'Ingresá un color válido');

export const commerceFormSchema = z.object({
    suc_nom: z.string().trim().min(1, 'Ingresá el nombre del comercio'),
    suc_dir: z.string().trim().min(1, 'Ingresá la dirección'),
    suc_cel: z.string().trim().min(1, 'Ingresá un celular de contacto'),
    rub_id: z.number().int().positive('Seleccioná un rubro'),
    loc_id: z.number().int().positive('Seleccioná una localidad'),
    suc_relacion_puntos: z.coerce
        .number()
        .positive('La relación de puntos debe ser mayor a 0'),
    /** Ready for backend `SucursalUpdate.suc_color`. */
    suc_color: brandColorSchema,
});

export type CommerceFormValues = z.infer<typeof commerceFormSchema>;
export type CommerceFormInput = z.input<typeof commerceFormSchema>;
