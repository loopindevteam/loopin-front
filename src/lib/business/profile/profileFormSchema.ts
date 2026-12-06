import { z } from 'zod';
import { LIMITS, maxLengthMessage } from '@/lib/validation/limits';
import { phoneField } from '@/lib/validation/phone';

export const profileFormSchema = z.object({
    usu_nombre: z
        .string()
        .trim()
        .min(1, 'Ingresá el nombre')
        .max(LIMITS.personName, maxLengthMessage('El nombre', LIMITS.personName)),
    usu_apellido: z
        .string()
        .trim()
        .min(1, 'Ingresá el apellido')
        .max(LIMITS.personName, maxLengthMessage('El apellido', LIMITS.personName)),
    usu_cel: phoneField({ required: true, requiredMessage: 'Ingresá un celular' }),
    usu_loc_id: z.number().int().positive('Seleccioná una localidad'),
});

export type ProfileFormValues = z.infer<typeof profileFormSchema>;
