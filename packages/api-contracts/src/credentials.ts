import { z } from 'zod';

const numericIdSchema = z.coerce.number().int();
const pointsSchema = z
  .union([z.number(), z.string()])
  .transform((value) => {
    const parsed = typeof value === 'number' ? value : Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  });

const booleanLikeSchema = z
  .union([z.boolean(), z.number(), z.string()])
  .transform((value) => {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'number') return value === 1;
    return value === '1' || value.toLowerCase() === 'true';
  });

export const clienteCredentialSchema = z.object({
  tar_id: numericIdSchema,
  neg_id: numericIdSchema,
  suc_id: numericIdSchema,
  tar_nro: z.string(),
  tar_puntos_disponibles: pointsSchema,
  tar_fecha_emision: z.string(),
  tar_activa: booleanLikeSchema.optional().default(true),
  suc_nom: z.string().nullable().optional(),
}).passthrough();

export const clienteCredentialsResponseSchema = z.object({
  tarjetas: z.array(clienteCredentialSchema).default([]),
  mensaje: z.string().optional(),
}).strict();

export const createClienteCredentialRequestSchema = z.object({
  suc_id: numericIdSchema,
  neg_id: numericIdSchema,
}).strict();

export const createClienteCredentialResponseSchema = z.object({
  mensaje: z.string().optional(),
}).passthrough();

export type ClienteCredential = z.infer<typeof clienteCredentialSchema>;
export type ClienteCredentialsResponse = z.infer<typeof clienteCredentialsResponseSchema>;
export type CreateClienteCredentialRequest = z.infer<typeof createClienteCredentialRequestSchema>;
export type CreateClienteCredentialResponse = z.infer<typeof createClienteCredentialResponseSchema>;
