import { z } from 'zod';

export const authRoleSchema = z.enum(['cliente', 'encargado', 'operativo', 'admin']);
export const clientRoleSchema = z.literal('cliente');

export type AuthRole = z.infer<typeof authRoleSchema>;
export type ClientRole = z.infer<typeof clientRoleSchema>;

export const roleValidationResponseSchema = z.boolean();
