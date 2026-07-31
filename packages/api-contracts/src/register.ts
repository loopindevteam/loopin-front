import { z } from 'zod';

export const clienteRegisterRequestSchema = z.object({
  usuario: z.object({
    usu_username: z.string().min(2),
    usu_cel: z.string().default(''),
    usu_dni: z.string().min(7).max(8),
    usu_loc_id: z.number().int().positive().default(9999),
    tyc_version: z.string().trim().min(1),
  }).strict(),
  cliente: z.object({
    cli_nom: z.string().min(2),
    cli_ape: z.string().min(2),
    cli_fecha_nac: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  }).strict(),
}).strict();

export const clienteRegisterResponseSchema = z.object({
  mensaje: z.string().optional(),
}).passthrough();

export const clienteProfileUpdateRequestSchema = z.object({
  usu_cel: z.string().optional(),
  usu_loc_id: z.number().int().positive().optional(),
  usu_nombre: z.string().min(2).optional(),
  usu_apellido: z.string().min(2).optional(),
}).strict();

export const clienteProfileUpdateResponseSchema = z.object({
  mensaje: z.string().optional(),
}).passthrough();

export type ClienteRegisterRequest = z.infer<typeof clienteRegisterRequestSchema>;
export type ClienteRegisterResponse = z.infer<typeof clienteRegisterResponseSchema>;
export type ClienteProfileUpdateRequest = z.infer<typeof clienteProfileUpdateRequestSchema>;
export type ClienteProfileUpdateResponse = z.infer<typeof clienteProfileUpdateResponseSchema>;
