import { z } from 'zod';

export const sucursalSchema = z.object({
  suc_id: z.number(),
  neg_id: z.number(),
  suc_nom: z.string(),
  suc_dir: z.string().nullable().optional(),
  suc_cel: z.string().nullable().optional(),
  suc_url_foto: z.string().nullable().optional(),
  suc_color: z.string().nullable().optional(),
  suc_relacion_puntos: z.union([z.number(), z.string()]).nullable().optional(),
  rub_id: z.number().nullable().optional(),
  rub_nom: z.string().nullable().optional(),
  loc_id: z.number().nullable().optional(),
  loc_nom: z.string().nullable().optional(),
}).passthrough();

export const sucursalesResponseSchema = z.object({
  sucursales: z.array(sucursalSchema),
  mensaje: z.string(),
}).passthrough();

export type Sucursal = z.infer<typeof sucursalSchema>;
export type SucursalesResponse = z.infer<typeof sucursalesResponseSchema>;
