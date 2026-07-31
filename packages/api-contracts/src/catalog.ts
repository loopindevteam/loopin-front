import { z } from 'zod';

const numericIdSchema = z.coerce.number().int();

export const publicProductSchema = z.object({
  pro_id: numericIdSchema,
  neg_id: numericIdSchema,
  suc_id: numericIdSchema,
  suc_nom: z.string().nullable().optional(),
  pro_nom: z.string(),
  pro_puntos_canje: z.coerce.number(),
  pro_cantidad_disp: z.coerce.number(),
  pro_url_foto: z.string().nullable().optional(),
  cat_tip_nom: z.string().nullable().optional(),
  cat_tip_id: numericIdSchema.optional(),
  pro_tip_nom: z.string().nullable().optional(),
  pro_tip_id: numericIdSchema.optional(),
  pro_activo: z.union([z.boolean(), z.literal(0), z.literal(1)]).optional(),
  pro_tyc: z.string().nullable().optional(),
  rub_id: numericIdSchema.optional(),
}).passthrough();

export const cursorPaginationMetaSchema = z.object({
  siguiente_cursor: z.coerce.number().int().nullable(),
  limite: z.coerce.number().int(),
  hay_mas: z.boolean(),
  total: z.coerce.number().int().optional(),
});

/** `GET /productos/negocio_sucursal/{neg}/{suc}` — sin paginación. */
export const publicProductsBySucursalResponseSchema = z.object({
  productos: z.array(publicProductSchema),
  mensaje: z.string(),
}).strict();

/** `GET /productos?limite=&cursor=` — catálogo público con cursor. */
export const publicProductsResponseSchema = z.object({
  productos: z.array(publicProductSchema),
  mensaje: z.string(),
  paginacion: cursorPaginationMetaSchema,
}).strict();

export const publicPromotionSchema = z.object({
  cod_prom_publico: z.string(),
  cod_prom_fecha_emision: z.string(),
  cod_prom_fecha_expiracion: z.string(),
  cod_prom_uso_max: z.coerce.number(),
  pro_nom: z.string(),
  pro_url_foto: z.string().nullable().optional(),
  est_cod_nom: z.string().nullable().optional(),
  suc_nom: z.string().nullable().optional(),
  /** Present on `GET /codigos_promocion/publicos`; pair identifies the branch. */
  neg_id: numericIdSchema.optional(),
  suc_id: numericIdSchema.optional(),
  pro_tyc: z.string().nullable().optional(),
  cod_prom_tyc: z.string().nullable().optional(),
}).passthrough();

export const publicPromotionsBySucursalResponseSchema = z.object({
  codigos_promocionales: z.array(publicPromotionSchema),
  mensaje: z.string(),
}).strict();

export type PublicProduct = z.infer<typeof publicProductSchema>;
export type CursorPaginationMeta = z.infer<typeof cursorPaginationMetaSchema>;
export type PublicProductsBySucursalResponse = z.infer<typeof publicProductsBySucursalResponseSchema>;
export type PublicProductsResponse = z.infer<typeof publicProductsResponseSchema>;
export type PublicPromotion = z.infer<typeof publicPromotionSchema>;
export type PublicPromotionsBySucursalResponse = z.infer<typeof publicPromotionsBySucursalResponseSchema>;
