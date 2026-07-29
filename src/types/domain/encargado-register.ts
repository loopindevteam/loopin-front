import { z } from 'zod';
import { managerRegistrationRequestSchema } from '@/types/domain/business';

export const encargadoManagerFormSchema = managerRegistrationRequestSchema
    .omit({ tyc_version: true })
    .extend({
        es_nom: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres'),
        es_ape: z.string().trim().min(2, 'El apellido debe tener al menos 2 caracteres'),
        usu_username: z
            .string()
            .trim()
            .min(3, 'El username debe tener al menos 3 caracteres')
            .max(20, 'El username no puede tener más de 20 caracteres')
            .regex(/^[a-zA-Z0-9_]+$/, 'Solo letras, números y guiones bajos'),
        acceptedTerms: z.boolean().refine((value) => value === true, {
            message: 'Debés aceptar los Términos y Condiciones y la Política de Privacidad',
        }),
    });

export const encargadoBusinessFormSchema = z
    .object({
        negocio: z
            .object({
                neg_nom: z.string().trim().min(1),
            })
            .strict(),
        sucursal: z
            .object({
                suc_nom: z.string().trim().min(1),
                suc_dir: z.string().trim().min(1),
                suc_cel: z.string().trim().min(1),
                rub_id: z.number().int().positive(),
                loc_id: z.number().int().positive(),
            })
            .strict(),
    })
    .strict();

export type EncargadoManagerFormValues = z.input<typeof encargadoManagerFormSchema>;
export type EncargadoBusinessFormValues = z.input<typeof encargadoBusinessFormSchema>;

export interface EncargadoProfile {
    es_nom: string;
    es_ape: string;
}
