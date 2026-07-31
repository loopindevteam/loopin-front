import { z } from 'zod';

export const clienteProfileSchema = z.object({
  usu_username: z.string(),
  usu_mail: z.string().email(),
  usu_cel: z.string().nullable().optional(),
  usu_dni: z.string().nullable().optional(),
  cli_nom: z.string().nullable().optional(),
  cli_ape: z.string().nullable().optional(),
  cli_fec_nac: z.string().nullable().optional(),
  loc_nom: z.string().nullable().optional(),
}).passthrough();

export const clienteProfileResponseSchema = z.object({
  usuario: clienteProfileSchema,
  mensaje: z.string(),
}).strict();

export const usuarioLoginResponseSchema = z.object({
  mensaje: z.string(),
}).strict();

export const clienteEstadoMensajeResponseSchema = z.object({
  mensaje: z.string(),
}).strict();

export type ClienteProfile = z.infer<typeof clienteProfileSchema>;
export type ClienteProfileResponse = z.infer<typeof clienteProfileResponseSchema>;
export type UsuarioLoginResponse = z.infer<typeof usuarioLoginResponseSchema>;
export type ClienteEstadoMensajeResponse = z.infer<typeof clienteEstadoMensajeResponseSchema>;
