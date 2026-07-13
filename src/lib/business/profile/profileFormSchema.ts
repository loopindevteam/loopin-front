import { z } from 'zod';

export const profileFormSchema = z.object({
    usu_cel: z.string().trim().min(1, 'Ingresá un celular'),
    usu_loc_id: z.number().int().positive('Seleccioná una localidad'),
});

export type ProfileFormValues = z.infer<typeof profileFormSchema>;
