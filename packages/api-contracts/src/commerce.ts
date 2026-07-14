import { z } from 'zod';

const numericIdSchema = z.coerce.number().int();

export const rubroSchema = z.object({
  rub_id: numericIdSchema,
  rub_nom: z.string(),
}).passthrough();

export const rubrosResponseSchema = z.object({
  rubros: z.array(rubroSchema),
  mensaje: z.string(),
}).strict();

export const publicSucursalSchema = z.object({
  suc_id: numericIdSchema,
  neg_id: numericIdSchema,
  suc_nom: z.string(),
  suc_dir: z.string().nullable().optional(),
  suc_cel: z.string().nullable().optional(),
  suc_url_foto: z.string().nullable().optional(),
  suc_color: z.string().nullable().optional(),
  rub_id: numericIdSchema,
  rub_nom: z.string().nullable().optional(),
}).passthrough();

export const publicSucursalesResponseSchema = z.object({
  sucursales: z.array(publicSucursalSchema),
  mensaje: z.string(),
}).strict();

export type Rubro = z.infer<typeof rubroSchema>;
export type RubrosResponse = z.infer<typeof rubrosResponseSchema>;
export type PublicSucursal = z.infer<typeof publicSucursalSchema>;
export type PublicSucursalesResponse = z.infer<typeof publicSucursalesResponseSchema>;
