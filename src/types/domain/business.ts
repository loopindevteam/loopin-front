import { z } from 'zod';
import { phoneField } from '@/lib/validation/phone';

export const managerRegistrationRequestSchema = z.object({
    usu_username: z.string().trim().min(1),
    usu_cel: phoneField().default(''),
    usu_dni: z.string().trim().min(1),
    usu_loc_id: z.number().int().positive().default(9999),
    tyc_version: z.string().trim().min(1),
}).strict();

export const managerRegistrationResponseSchema = z.object({
    mensaje: z.string(),
}).strict();

export const businessGenerationRequestSchema = z.object({
    negocio: z.object({
        neg_nom: z.string().trim().min(1),
    }).strict(),
    sucursal: z.object({
        suc_nom: z.string().trim().min(1),
        suc_dir: z.string().trim().min(1),
        suc_cel: z.string().trim().min(1),
        rub_id: z.number().int().positive(),
        loc_id: z.number().int().positive(),
        suc_lat: z.number().finite().optional(),
        suc_lng: z.number().finite().optional(),
    }).strict().superRefine((data, ctx) => {
        const hasLat = data.suc_lat !== undefined;
        const hasLng = data.suc_lng !== undefined;
        if (hasLat !== hasLng) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'Latitud y longitud deben enviarse juntas.',
            });
        }
    }),
    encargado: z.object({
        es_nom: z.string().trim().min(1),
        es_ape: z.string().trim().min(1),
    }).strict(),
}).strict();

export const businessGenerationResponseSchema = z.object({
    mensaje: z.string(),
    negocio: z.object({
        neg_id: z.number().int().positive(),
        neg_nom: z.string(),
    }).strict(),
    sucursal: z.object({
        suc_id: z.number().int().positive(),
        suc_nom: z.string(),
        suc_codigo_publico: z.string().optional(),
        suc_lat: z.number().finite().nullable().optional(),
        suc_lng: z.number().finite().nullable().optional(),
    }).strict(),
    encargado: z.object({
        es_nom: z.string(),
        es_ape: z.string(),
    }).strict(),
}).strict();

export const businessContextResponseSchema = z.object({
    encargado: z.object({
        neg_id: z.number().int().positive(),
        suc_id: z.number().int().positive(),
        es_nom: z.string(),
        es_ape: z.string(),
        es_id: z.number().int().positive(),
    }).strict(),
    mensaje: z.string(),
}).strict();

export const sidebarCountsResponseSchema = z.object({
    ventas: z.number().int().nonnegative(),
    canjes: z.number().int().nonnegative(),
    productos: z.number().int().nonnegative(),
    clientes: z.number().int().nonnegative(),
    mensaje: z.string(),
}).strict();

export const roleValidationResponseSchema = z.boolean();

export const rubrosResponseSchema = z.object({
    rubros: z.array(z.object({
        rub_id: z.number().int().positive(),
        rub_nom: z.string(),
    }).strict()),
    mensaje: z.string(),
}).strict();

export const localidadesResponseSchema = z.object({
    localidades: z.array(z.object({
        loc_id: z.number().int().positive(),
        loc_nom: z.string(),
        pro_id: z.number().int().positive(),
    }).strict()),
    mensaje: z.string(),
}).strict();

export const provinciasResponseSchema = z.object({
    provincias: z.array(z.object({
        pro_id: z.number().int().positive(),
        pro_nom: z.string(),
    }).strict()),
    mensaje: z.string(),
}).strict();

export type ManagerRegistrationRequest = z.input<typeof managerRegistrationRequestSchema>;
export type ManagerRegistrationResponse = z.infer<typeof managerRegistrationResponseSchema>;
export type BusinessGenerationRequest = z.input<typeof businessGenerationRequestSchema>;
export type BusinessGenerationResponse = z.infer<typeof businessGenerationResponseSchema>;
export type BusinessContextResponse = z.infer<typeof businessContextResponseSchema>;
export type SidebarCountsResponse = z.infer<typeof sidebarCountsResponseSchema>;
export type RubrosResponse = z.infer<typeof rubrosResponseSchema>;
export type LocalidadesResponse = z.infer<typeof localidadesResponseSchema>;
export type ProvinciasResponse = z.infer<typeof provinciasResponseSchema>;

