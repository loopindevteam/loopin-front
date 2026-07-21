import { z } from 'zod';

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

export const birthdayCouponsResponseSchema = z.object({
  cupones_cumpleanos: z.array(cuponCumpleanosSchema),
  mensaje: z.string(),
}).strict();

export type CuponCumpleanos = z.infer<typeof cuponCumpleanosSchema>;
export type BirthdayCouponsResponse = z.infer<typeof birthdayCouponsResponseSchema>;
