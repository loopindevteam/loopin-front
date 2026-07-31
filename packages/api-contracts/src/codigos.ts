import { z } from 'zod';

const numericIdSchema = z.coerce.number().int();

export const cuponCumpleanosSchema = z.object({
  cod_prom_publico: z.string(),
  cod_prom_fecha_emision: z.string(),
  cod_prom_fecha_expiracion: z.string(),
  cod_prom_uso_max: z.number(),
  pro_nom: z.string(),
  pro_url_foto: z.string(),
  suc_nom: z.string(),
  pro_tyc: z.string().nullable().optional(),
  cod_prom_tyc: z.string().nullable().optional(),
}).passthrough();

const emptyObjectAsEmptyArray = z
  .record(z.never())
  .transform((): Array<z.infer<typeof cuponCumpleanosSchema>> => []);

export const birthdayCouponsResponseSchema = z.object({
  cupones_cumpleanos: z.union([
    z.array(cuponCumpleanosSchema),
    emptyObjectAsEmptyArray,
  ]),
  mensaje: z.string(),
}).strict();

export type CuponCumpleanos = z.infer<typeof cuponCumpleanosSchema>;
export type BirthdayCouponsResponse = z.infer<typeof birthdayCouponsResponseSchema>;

export const clienteCouponStatusIdSchema = z.union([z.literal(1), z.literal(2)]);

export const clienteCouponSchema = z.object({
  cod_publico: z.string(),
  pro_id: numericIdSchema,
  neg_id: numericIdSchema,
  suc_id: numericIdSchema,
  pro_nom: z.string(),
  pro_puntos_canje: z.coerce.number(),
  suc_nom: z.string(),
  /** Present on redeemed coupons (`estado=2`); null/absent on active. */
  can_fecha_canje: z.string().nullable().optional(),
}).passthrough();

export const clienteCouponsResponseSchema = z.object({
  cupones: z.array(clienteCouponSchema),
  mensaje: z.string(),
}).strict();

export const generateClienteCouponRequestSchema = z.object({
  pro_id: numericIdSchema,
  neg_id: numericIdSchema,
  suc_id: numericIdSchema,
}).strict();

export const generateClienteCouponResponseSchema = z.object({
  mensaje: z.string(),
  codigo_cupon: z.string(),
}).strict();

export const redeemPointsCodeRequestSchema = z.object({
  cod_pun_publico: z.string().trim().min(1),
}).strict();

export const redeemPointsCodeResponseSchema = z.object({
  mensaje: z.string(),
  puntos_asignados: z.coerce.number(),
  sucursal: z.string(),
}).strict();

export type ClienteCouponStatusId = z.infer<typeof clienteCouponStatusIdSchema>;
export type ClienteCoupon = z.infer<typeof clienteCouponSchema>;
export type ClienteCouponsResponse = z.infer<typeof clienteCouponsResponseSchema>;
export type GenerateClienteCouponRequest = z.infer<typeof generateClienteCouponRequestSchema>;
export type GenerateClienteCouponResponse = z.infer<typeof generateClienteCouponResponseSchema>;
export type RedeemPointsCodeRequest = z.infer<typeof redeemPointsCodeRequestSchema>;
export type RedeemPointsCodeResponse = z.infer<typeof redeemPointsCodeResponseSchema>;
