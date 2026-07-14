import { z } from 'zod';

const pointsSchema = z
  .union([z.number(), z.string()])
  .transform((value) => {
    const parsed = typeof value === 'number' ? value : Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  });

export const clienteCardHistoryItemSchema = z.object({
  tra_tip_nom: z.string(),
  his_tar_puntos_trans: pointsSchema,
  his_tar_saldo_anterior: pointsSchema,
  his_tar_saldo_nuevo: pointsSchema,
  his_tar_fecha_trans: z.string(),
}).passthrough();

export const clienteCardHistoryResponseSchema = z.object({
  historial_tarjeta: z.array(clienteCardHistoryItemSchema).default([]),
  mensaje: z.string().optional(),
}).strict();

export const clienteRedemptionHistoryItemSchema = z.object({
  can_fecha_canje: z.string(),
  cod_publico: z.string().nullable().optional(),
  suc_nom: z.string().nullable().optional(),
  pro_nom: z.string().nullable().optional(),
  can_nro_ticket: z.string().nullable().optional(),
}).passthrough();

export const clienteRedemptionHistoryResponseSchema = z.object({
  historial_canjes: z.array(clienteRedemptionHistoryItemSchema).default([]),
  mensaje: z.string().optional(),
}).strict();

export type ClienteCardHistoryItem = z.infer<typeof clienteCardHistoryItemSchema>;
export type ClienteCardHistoryResponse = z.infer<typeof clienteCardHistoryResponseSchema>;
export type ClienteRedemptionHistoryItem = z.infer<typeof clienteRedemptionHistoryItemSchema>;
export type ClienteRedemptionHistoryResponse = z.infer<typeof clienteRedemptionHistoryResponseSchema>;
