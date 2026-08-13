import { z } from 'zod';

export const productoSchema = z.object({
  pro_id: z.number(),
  suc_id: z.number(),
  neg_id: z.number(),
  pro_nom: z.string(),
  pro_puntos_canje: z.number(),
  pro_cantidad_disp: z.number(),
  pro_url_foto: z.string().nullable().optional(),
  pro_activo: z.number(),
  suc_nom: z.string().nullable().optional(),
  pro_tip_nom: z.string().nullable().optional(),
  pro_tip_id: z.number().nullable().optional(),
  cat_tip_nom: z.string().nullable().optional(),
  cat_tip_id: z.number().nullable().optional(),
}).passthrough();

export const cursorPaginationMetaSchema = z.object({
  siguiente_cursor: z.number().nullable(),
  limite: z.number(),
  hay_mas: z.boolean(),
  total: z.number().optional(),
}).passthrough();

export const productosResponseSchema = z.object({
  productos: z.array(productoSchema),
  mensaje: z.string(),
  paginacion: cursorPaginationMetaSchema.optional(),
}).passthrough();

export type Producto = z.infer<typeof productoSchema>;
export type ProductosResponse = z.infer<typeof productosResponseSchema>;
