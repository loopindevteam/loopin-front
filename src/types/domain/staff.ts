import { z } from 'zod';

export const businessUserRoleSchema = z.union([z.literal(2), z.literal(4)]);

export const createBusinessUserRequestSchema = z.object({
    usu_username: z.string().trim().min(1),
    usu_mail: z.string().trim().email().transform((value) => value.toLowerCase()),
    usu_password: z.string()
        .min(6)
        .refine((value) => /[A-Z]/.test(value), 'Debe incluir una mayúscula')
        .refine((value) => /[^a-zA-Z0-9]/.test(value), 'Debe incluir un carácter especial'),
    tip_id: businessUserRoleSchema,
    usu_cel: z.string().trim().default(''),
    es_nom: z.string().trim().min(1),
    es_ape: z.string().trim().min(1),
}).strict();

export const createBusinessUserResponseSchema = z.object({
    mensaje: z.string(),
    data: z.object({
        usu_id: z.string().min(1),
        usu_mail: z.string().email(),
        usu_username: z.string(),
        tip_id: businessUserRoleSchema,
        neg_id: z.number().int().positive(),
        suc_id: z.number().int().positive(),
        email_verification_required: z.boolean(),
    }).strict(),
}).strict();

export const userLoginResponseSchema = z.object({
    mensaje: z.string(),
}).strict();

export const businessUserProfileResponseSchema = z.object({
    usuario: z.object({
        usu_username: z.string(),
        usu_mail: z.string().email(),
        usu_cel: z.string(),
        usu_dni: z.string(),
        cli_nom: z.string().nullable(),
        cli_ape: z.string().nullable(),
        cli_fec_nac: z.string().nullable(),
        loc_nom: z.string(),
    }).strict(),
    mensaje: z.string(),
}).strict();

export type CreateBusinessUserRequest = z.input<typeof createBusinessUserRequestSchema>;
export type CreateBusinessUserResponse = z.infer<typeof createBusinessUserResponseSchema>;
export type BusinessUserRole = z.infer<typeof businessUserRoleSchema>;
export type UserLoginResponse = z.infer<typeof userLoginResponseSchema>;
export type BusinessUserProfileResponse = z.infer<typeof businessUserProfileResponseSchema>;

export const businessStaffMemberSchema = z.object({
    usu_id: z.string().min(1),
    usu_username: z.string(),
    usu_mail: z.string().email(),
    tip_id: businessUserRoleSchema,
    usu_activo: z.boolean(),
    usu_fecha_alta: z.string(),
}).strict();

export const businessStaffListResponseSchema = z.object({
    mensaje: z.string(),
    usuarios: z.array(businessStaffMemberSchema),
}).strict();

export type BusinessStaffMember = z.infer<typeof businessStaffMemberSchema>;
export type BusinessStaffListResponse = z.infer<typeof businessStaffListResponseSchema>;
