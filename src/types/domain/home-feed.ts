import { z } from 'zod';

const numericIdSchema = z.coerce.number().int();
const nullableNumberSchema = z.coerce.number().nullable().optional();

export const homeFeedSectionIdSchema = z.enum([
  'interes',
  'nuevos',
  'ofertas',
  'mas_llevados_adheridos',
  'te_lo_estas_perdiendo',
]);

export const homeFeedSectionScopeSchema = z.enum(['adheridos', 'no_adheridos']);

export const homeFeedProductItemSchema = z.object({
  pro_id: numericIdSchema,
  pro_nom: z.string(),
  pro_url_foto: z.string().nullable().optional(),
  pro_puntos_canje: z.coerce.number(),
  neg_id: numericIdSchema,
  suc_id: numericIdSchema,
  suc_nom: z.string().nullable().optional(),
  puntos_usuario: nullableNumberSchema,
  can_redeem: z.boolean(),
  puntos_faltan: nullableNumberSchema,
}).passthrough();

export const homeFeedPromotionItemSchema = z.object({
  cod_prom_publico: z.string(),
  cod_prom_nom: z.string(),
  cod_prom_desc: z.string().nullable().optional(),
  cod_prom_tyc: z.string().nullable().optional(),
  cod_prom_fecha_emision: z.string().nullable().optional(),
  cod_prom_fecha_expiracion: z.string().nullable().optional(),
  /** Usos restantes (no total emitido). */
  cod_prom_uso_max: z.coerce.number(),
  pro_url_foto: z.string().nullable().optional(),
  neg_id: numericIdSchema,
  suc_id: numericIdSchema,
  suc_nom: z.string().nullable().optional(),
}).passthrough();

const homeFeedSectionBaseSchema = {
  id: homeFeedSectionIdSchema,
  /** Usar siempre este valor; no reconstruir el título desde `id`. */
  titulo: z.string(),
  scope: homeFeedSectionScopeSchema,
};

export const homeFeedProductSectionSchema = z.object({
  ...homeFeedSectionBaseSchema,
  tipo: z.literal('productos'),
  items: z.array(homeFeedProductItemSchema),
}).passthrough();

export const homeFeedPromotionSectionSchema = z.object({
  ...homeFeedSectionBaseSchema,
  tipo: z.literal('promociones'),
  items: z.array(homeFeedPromotionItemSchema),
}).passthrough();

export const homeFeedSectionSchema = z.discriminatedUnion('tipo', [
  homeFeedProductSectionSchema,
  homeFeedPromotionSectionSchema,
]);

export const homeFeedResponseSchema = z.object({
  adhesiones_count: z.coerce.number().int(),
  secciones: z.array(homeFeedSectionSchema),
  mensaje: z.string(),
}).strict();

export type HomeFeedSectionId = z.infer<typeof homeFeedSectionIdSchema>;
export type HomeFeedSectionScope = z.infer<typeof homeFeedSectionScopeSchema>;
export type HomeFeedProductItem = z.infer<typeof homeFeedProductItemSchema>;
export type HomeFeedPromotionItem = z.infer<typeof homeFeedPromotionItemSchema>;
export type HomeFeedProductSection = z.infer<typeof homeFeedProductSectionSchema>;
export type HomeFeedPromotionSection = z.infer<typeof homeFeedPromotionSectionSchema>;
export type HomeFeedSection = z.infer<typeof homeFeedSectionSchema>;
export type HomeFeedResponse = z.infer<typeof homeFeedResponseSchema>;

/** Backend default/contracted limit per section for the home feed. */
export const HOME_FEED_LIMIT_PER_SECTION = 12;
