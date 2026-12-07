import { z } from 'zod';
import { LIMITS, maxLengthMessage } from '@/lib/validation/limits';
import { phoneField } from '@/lib/validation/phone';

export const businessUserRoleSchema = z.union([z.literal(2), z.literal(4)]);

export const createBusinessUserRequestSchema = z.object({
    usu_username: z.string().trim().min(1),
    usu_mail: z
        .string()
        .trim()
        .max(LIMITS.email, maxLengthMessage('El email', LIMITS.email))
        .email('Ingresá un email válido')
        .transform((value) => value.toLowerCase()),
    usu_password: z.string()
        .min(6, 'La contraseña debe tener al menos 6 caracteres')
        .max(LIMITS.password, maxLengthMessage('La contraseña', LIMITS.password))
        .refine((value) => /[A-Z]/.test(value), 'Debe incluir una mayúscula')
        .refine((value) => /[^a-zA-Z0-9]/.test(value), 'Debe incluir un carácter especial'),
    tip_id: businessUserRoleSchema,
    usu_cel: phoneField().default(''),
    es_nom: z.string().trim().min(1, 'Ingresá el nombre').max(LIMITS.personName, maxLengthMessage('El nombre', LIMITS.personName)),
    es_ape: z.string().trim().min(1, 'Ingresá el apellido').max(LIMITS.personName, maxLengthMessage('El apellido', LIMITS.personName)),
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

export const businessStaffMemberSchema = z.object({
    usu_id: z.string().min(1),
    usu_username: z.string(),
    usu_mail: z.string().email(),
    usu_cel: z.string().nullable().optional(),
    es_nom: z.string(),
    es_ape: z.string(),
    tip_id: businessUserRoleSchema,
    usu_activo: z.boolean(),
    usu_fecha_alta: z.string().nullable(),
    usu_fecha_baja: z.string().nullable().optional(),
}).strict();

export const businessStaffListResponseSchema = z.object({
    mensaje: z.string(),
    data: z.array(businessStaffMemberSchema),
}).strict();

export const updateBusinessUserStatusRequestSchema = z.object({
    usu_activo: z.boolean(),
}).strict();

export const updateBusinessUserStatusResponseSchema = z.object({
    mensaje: z.string(),
    data: businessStaffMemberSchema,
}).strict();

export type CreateBusinessUserRequest = z.input<typeof createBusinessUserRequestSchema>;
export type CreateBusinessUserResponse = z.infer<typeof createBusinessUserResponseSchema>;
export type BusinessUserRole = z.infer<typeof businessUserRoleSchema>;
export type UserLoginResponse = z.infer<typeof userLoginResponseSchema>;
export type BusinessUserProfileResponse = z.infer<typeof businessUserProfileResponseSchema>;
export type BusinessStaffMember = z.infer<typeof businessStaffMemberSchema>;
export type BusinessStaffListResponse = z.infer<typeof businessStaffListResponseSchema>;
export type UpdateBusinessUserStatusRequest = z.input<typeof updateBusinessUserStatusRequestSchema>;
export type UpdateBusinessUserStatusResponse = z.infer<typeof updateBusinessUserStatusResponseSchema>;
