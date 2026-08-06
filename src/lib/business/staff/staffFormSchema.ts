import { z } from 'zod';
import { createBusinessUserRequestSchema } from '@/types/domain/staff';
import { STAFF_ROLE_OPERATIVO } from './staffConstants';

/** Formulario de alta: username se genera en mapStaffFormValues. */
export const staffFormSchema = createBusinessUserRequestSchema
    .omit({ usu_username: true })
    .extend({
        confirmPassword: z.string().min(1, 'Confirmá la contraseña'),
    })
    .strict()
    .refine((data) => data.usu_password === data.confirmPassword, {
        message: 'Las contraseñas no coinciden',
        path: ['confirmPassword'],
    });

export type StaffFormValues = z.input<typeof staffFormSchema>;

export const staffFormDefaultValues: StaffFormValues = {
    usu_mail: '',
    usu_password: '',
    confirmPassword: '',
    tip_id: STAFF_ROLE_OPERATIVO,
    usu_cel: '',
    es_nom: '',
    es_ape: '',
};
