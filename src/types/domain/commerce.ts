import { z } from 'zod';

export const sucursalUpdateRequestSchema = z
    .object({
        suc_nom: z.string().trim().min(1).optional(),
        suc_dir: z.string().trim().min(1).optional(),
        suc_cel: z.string().trim().optional(),
        suc_lat: z.number().finite().optional(),
        suc_lng: z.number().finite().optional(),
        rub_id: z.number().int().positive().optional(),
        loc_id: z.number().int().positive().optional(),
        suc_relacion_puntos: z.coerce.number().positive().optional(),
        /** Front ready; backend will accept when deployed. */
        suc_color: z
            .string()
            .trim()
            .regex(/^#[0-9A-Fa-f]{6}$/, 'Color inválido')
            .optional(),
        actualizacion_masiva_productos: z.boolean().optional(),
    })
    .strict()
    .superRefine((data, ctx) => {
        const touchedLocation =
            data.suc_dir !== undefined ||
            data.suc_lat !== undefined ||
            data.suc_lng !== undefined;
        if (!touchedLocation) return;

        if (
            data.suc_dir === undefined ||
            data.suc_lat === undefined ||
            data.suc_lng === undefined
        ) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message:
                    'Si modificás la ubicación, enviá dirección, latitud y longitud juntas.',
            });
        }
    });

export const sucursalUpdateResponseSchema = z.object({
    mensaje: z.string(),
    data: z
        .object({
            id_sol_pub: z.number().int().positive(),
            neg_id: z.number().int().positive(),
            suc_id: z.number().int().positive(),
            suc_est: z.number().int(),
        })
        .strict(),
});

export type SucursalUpdateRequest = z.input<typeof sucursalUpdateRequestSchema>;
export type SucursalUpdateResponse = z.infer<typeof sucursalUpdateResponseSchema>;

export const encargadoProfileUpdateRequestSchema = z
    .object({
        usu_cel: z.string().trim().optional(),
        usu_loc_id: z.number().int().positive().optional(),
        usu_nombre: z.string().trim().min(1).optional(),
        usu_apellido: z.string().trim().min(1).optional(),
    })
    .strict()
    .refine(
        (data) =>
            data.usu_cel !== undefined ||
            data.usu_loc_id !== undefined ||
            data.usu_nombre !== undefined ||
            data.usu_apellido !== undefined,
        { message: 'Indicá al menos un campo para actualizar' }
    );

export const encargadoProfileUpdateResponseSchema = z.object({
    mensaje: z.string(),
});

export type EncargadoProfileUpdateRequest = z.input<
    typeof encargadoProfileUpdateRequestSchema
>;
export type EncargadoProfileUpdateResponse = z.infer<
    typeof encargadoProfileUpdateResponseSchema
>;
