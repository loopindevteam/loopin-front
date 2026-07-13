import { z } from 'zod';

export const commerceFormSchema = z.object({
    suc_nom: z.string().trim().min(1, 'Ingresá el nombre del comercio'),
    suc_dir: z.string().trim().min(1, 'Ingresá la dirección'),
    suc_cel: z.string().trim().min(1, 'Ingresá un celular de contacto'),
    rub_id: z.number().int().positive('Seleccioná un rubro'),
    loc_id: z.number().int().positive('Seleccioná una localidad'),
    suc_relacion_puntos: z.coerce
        .number()
        .positive('La relación de puntos debe ser mayor a 0'),
});

export type CommerceFormValues = z.infer<typeof commerceFormSchema>;
