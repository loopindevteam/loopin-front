import { z } from 'zod';
import { managerRegistrationRequestSchema } from '@/types/domain/business';
import { getDocumentError } from '@/lib/validation/documento';
import { LIMITS, maxLengthMessage } from '@/lib/validation/limits';
import { personNameField } from '@/lib/validation/persona';
import { phoneField } from '@/lib/validation/phone';

/**
 * Formulario step 2: username y tyc_version se agregan en el submit.
 * `usu_doc_tipo` es solo de UI (CUIL o CUIT): decide cómo se valida `usu_dni` y no se envía al backend.
 */
export const encargadoManagerFormSchema = managerRegistrationRequestSchema
    .omit({ tyc_version: true, usu_username: true })
    .extend({
        usu_doc_tipo: z.enum(['cuil', 'cuit']).default('cuil'),
        es_nom: personNameField('El nombre'),
        es_ape: personNameField('El apellido'),
        acceptedTerms: z.boolean().refine((value) => value === true, {
            message: 'Debés aceptar los Términos y Condiciones y la Política de Privacidad',
        }),
    })
    .superRefine((data, ctx) => {
        const message = getDocumentError(data.usu_doc_tipo, data.usu_dni);
        if (message) {
            ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['usu_dni'], message });
        }
    });

export const encargadoBusinessFormSchema = z
    .object({
        negocio: z
            .object({
                neg_nom: z
                    .string()
                    .trim()
                    .min(1, 'Ingresá el nombre del comercio')
                    .max(LIMITS.businessName, maxLengthMessage('El nombre', LIMITS.businessName)),
            })
            .strict(),
        sucursal: z
            .object({
                suc_nom: z
                    .string()
                    .trim()
                    .min(1, 'Ingresá el nombre de la sucursal')
                    .max(LIMITS.branchName, maxLengthMessage('El nombre', LIMITS.branchName)),
                suc_dir: z
                    .string()
                    .trim()
                    .min(1, 'Ingresá la dirección')
                    .max(LIMITS.branchAddress, maxLengthMessage('La dirección', LIMITS.branchAddress)),
                suc_cel: phoneField({ required: true }),
                rub_id: z.number().int().positive(),
                loc_id: z.number().int().positive(),
                suc_lat: z.number().finite().nullable().optional(),
                suc_lng: z.number().finite().nullable().optional(),
            })
            .strict()
            .superRefine((data, ctx) => {
                const hasLat = typeof data.suc_lat === 'number';
                const hasLng = typeof data.suc_lng === 'number';
                if (hasLat !== hasLng) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        message: 'Latitud y longitud deben ir juntas.',
                    });
                }
            }),
    })
    .strict();

export type EncargadoManagerFormValues = z.input<typeof encargadoManagerFormSchema>;
export type EncargadoBusinessFormValues = z.input<typeof encargadoBusinessFormSchema>;

export interface EncargadoProfile {
    es_nom: string;
    es_ape: string;
}
