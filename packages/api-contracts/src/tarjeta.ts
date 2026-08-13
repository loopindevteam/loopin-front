import { z } from 'zod';

export const tarjetaSchema = z.object({
  tar_id: z.number(),
  suc_id: z.number(),
  neg_id: z.number(),
  tar_nro: z.string(),
  tar_puntos_disponibles: z.number(),
  tar_fecha_emision: z.string(),
  tar_fecha_baja: z.string().nullable(),
  tar_activa: z.number(),
  suc_nom: z.string().nullable().optional(),
  suc_url_foto: z.string().nullable().optional(),
  suc_color: z.string().nullable().optional(),
}).passthrough();

export const tarjetasResponseSchema = z.object({
  tarjetas: z.array(tarjetaSchema),
  mensaje: z.string(),
}).passthrough();

export const historialTarjetaItemSchema = z.object({
  tra_tip_nom: z.string(),
  his_tar_puntos_trans: z.number(),
  his_tar_saldo_anterior: z.number(),
  his_tar_saldo_nuevo: z.number(),
  his_tar_fecha_trans: z.string(),
}).passthrough();

export const historialTarjetaResponseSchema = z.object({
  historial_tarjeta: z.array(historialTarjetaItemSchema),
  mensaje: z.string(),
}).passthrough();

export const crearTarjetaRequestSchema = z.object({
  suc_id: z.number(),
  neg_id: z.number(),
});

export type Tarjeta = z.infer<typeof tarjetaSchema>;
export type TarjetasResponse = z.infer<typeof tarjetasResponseSchema>;
export type HistorialTarjetaItem = z.infer<typeof historialTarjetaItemSchema>;
export type HistorialTarjetaResponse = z.infer<typeof historialTarjetaResponseSchema>;
export type CrearTarjetaRequest = z.infer<typeof crearTarjetaRequestSchema>;
