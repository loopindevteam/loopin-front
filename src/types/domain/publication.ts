import { z } from 'zod';

export const publicationStatusSchema = z.enum([
    'published',
    'under_review',
    'rejected',
    'not_published',
]);

export const publicationStatusIdSchema = z.union([
    z.literal(9),
    z.literal(10),
    z.literal(11),
    z.literal(12),
]);

export const publicationTypeSchema = z.union([z.literal(1), z.literal(2)]);
export const publicationActionSchema = z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
]);

export const requestBusinessPublicationRequestSchema = z.object({
    id_tip_sol: z.literal(1),
    id_tip_acc: publicationActionSchema,
    pro_id: z.null().optional(),
    sol_pub_content: z.string().trim().min(1),
    moderacion_automatica: z.boolean().default(true),
}).strict();

export const publicationDecisionRequestSchema = z.object({
    sol_pub_com: z.string().trim().nullable().optional(),
    id_tip_sol: publicationTypeSchema,
    neg_id: z.number().int().positive(),
    suc_id: z.number().int().positive(),
    pro_id: z.number().int().positive().nullable().optional(),
}).strict();

export const publicationRequestSchema = z.object({
    id_sol_pub: z.number().int().positive(),
    neg_id: z.number().int().positive(),
    suc_id: z.number().int().positive(),
    sol_pub_com: z.string().nullable(),
    usu_id_request: z.string().nullable(),
    usu_id_review: z.string().nullable(),
    sol_pub_fec_request: z.string().nullable(),
    sol_pub_fec_review: z.string().nullable(),
    id_tip_sol: publicationTypeSchema,
    id_est_sol: publicationStatusIdSchema,
    id_tip_acc: publicationActionSchema,
    pro_id: z.number().int().positive().nullable(),
    sol_pub_content: z.string().nullable(),
    sol_pub_com_review_manual: z.string().nullable(),
}).strict();

export const publicationRequestsResponseSchema = z.object({
    mensaje: z.string(),
    solicitudes: z.array(publicationRequestSchema),
}).strict();

export const publishProductResponseSchema = z.object({
    mensaje: z.string(),
    data: z.object({
        pro_id: z.number().int().positive(),
        pro_est: z.literal(10),
        id_sol_pub: z.number().int().positive(),
    }).strict(),
}).strict();

export const publicationMessageResponseSchema = z.object({
    mensaje: z.string(),
}).strict();

export function publicationStatusFromId(
    status: z.infer<typeof publicationStatusIdSchema>
): z.infer<typeof publicationStatusSchema> {
    return {
        9: 'published',
        10: 'under_review',
        11: 'rejected',
        12: 'not_published',
    }[status] as z.infer<typeof publicationStatusSchema>;
}

export type PublicationStatus = z.infer<typeof publicationStatusSchema>;
export type RequestBusinessPublicationRequest = z.input<typeof requestBusinessPublicationRequestSchema>;
export type PublicationDecisionRequest = z.input<typeof publicationDecisionRequestSchema>;
export type PublicationRequest = z.infer<typeof publicationRequestSchema>;
export type PublicationRequestsResponse = z.infer<typeof publicationRequestsResponseSchema>;
export type PublishProductResponse = z.infer<typeof publishProductResponseSchema>;
export type PublicationMessageResponse = z.infer<typeof publicationMessageResponseSchema>;

