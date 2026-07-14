import { z } from 'zod';

const numericIdSchema = z.coerce.number().int();

export const provinciaSchema = z.object({
  pro_id: numericIdSchema,
  pro_nom: z.string(),
}).passthrough();

export const localidadSchema = z.object({
  loc_id: numericIdSchema,
  loc_nom: z.string(),
  pro_id: numericIdSchema,
}).passthrough();

export const provinciasResponseSchema = z.object({
  provincias: z.array(provinciaSchema).default([]),
  mensaje: z.string().optional(),
}).strict();

export const localidadesResponseSchema = z.object({
  localidades: z.array(localidadSchema).default([]),
  mensaje: z.string().optional(),
}).strict();

export type Provincia = z.infer<typeof provinciaSchema>;
export type Localidad = z.infer<typeof localidadSchema>;
export type ProvinciasResponse = z.infer<typeof provinciasResponseSchema>;
export type LocalidadesResponse = z.infer<typeof localidadesResponseSchema>;
