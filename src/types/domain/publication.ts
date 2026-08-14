import { z } from 'zod';
import type { CursorPaginationMeta } from '@/api/cursorPagination';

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
    moderacion_automatica: z.boolean().default(false),
}).strict();

/** Backend solo acepta comentario opcional; el resto se deriva del id_sol_pub. */
export const publicationDecisionRequestSchema = z.object({
    sol_pub_com: z.string().trim().max(2048).nullable().optional(),
}).strict();

const nullableString = z.string().nullable().optional();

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
    neg_nom: nullableString,
    suc_nom: nullableString,
    pro_nom: nullableString,
    suc_dir: nullableString,
    rub_nom: nullableString,
    suc_url_foto: nullableString,
    pro_url_foto: nullableString,
    requiere_revision_manual: z.coerce.boolean().optional(),
}).strict();

export const publicationRequestsPaginationSchema = z.object({
    siguiente_cursor: z.number().int().positive().nullable(),
    limite: z.number().int().positive(),
    hay_mas: z.boolean(),
}).strict();

export const publicationRequestsResponseSchema = z.object({
    mensaje: z.string(),
    solicitudes: z.array(publicationRequestSchema),
    paginacion: publicationRequestsPaginationSchema.optional(),
}).strict();

export const publicationRequestDetailSchema = publicationRequestSchema.extend({
    suc_cel: nullableString,
    loc_nom: nullableString,
    suc_est: z.number().int().nullable().optional(),
    pro_puntos_canje: z.number().nullable().optional(),
    pro_cantidad_disp: z.number().nullable().optional(),
    pro_tyc: nullableString,
    pro_est: publicationStatusIdSchema.nullable().optional(),
    pro_activo: z.boolean().nullable().optional(),
}).strict();

export const publicationRequestDetailResponseSchema = z.object({
    mensaje: z.string(),
    data: publicationRequestDetailSchema,
}).strict();

export const publishProductResponseSchema = z.object({
    mensaje: z.string(),
    data: z.object({
        pro_id: z.number().int().positive(),
        pro_est: z.literal(10),
        id_sol_pub: z.number().int().positive(),
    }).strict(),
}).strict();

/** POST /solicitud_publicacion (create) may include `data`; approve/reject return only `mensaje`. */
export const publicationMessageResponseSchema = z.object({
    mensaje: z.string(),
    data: z
        .object({
            id_sol_pub: z.number().int().positive(),
            neg_id: z.number().int().positive(),
            suc_id: z.number().int().positive(),
            id_tip_sol: publicationTypeSchema,
            id_est_sol: publicationStatusIdSchema,
        })
        .strict()
        .optional(),
}).strict();

export const publicationRequestsQuerySchema = z.object({
    id_tip_sol: publicationTypeSchema.optional(),
    id_est_sol: publicationStatusIdSchema.optional(),
    q: z.string().trim().max(100).optional(),
    desde: z.string().optional(),
    hasta: z.string().optional(),
    requiere_revision_manual: z.boolean().optional(),
    cursor: z.number().int().positive().nullable().optional(),
    limite: z.number().int().min(1).max(50).optional(),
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
export type PublicationRequestDetail = z.infer<typeof publicationRequestDetailSchema>;
export type PublicationRequestsResponse = z.infer<typeof publicationRequestsResponseSchema>;
export type PublicationRequestDetailResponse = z.infer<typeof publicationRequestDetailResponseSchema>;
export type PublishProductResponse = z.infer<typeof publishProductResponseSchema>;
export type PublicationMessageResponse = z.infer<typeof publicationMessageResponseSchema>;
export type PublicationRequestsQuery = z.input<typeof publicationRequestsQuerySchema>;
export type PublicationRequestsPagination = z.infer<typeof publicationRequestsPaginationSchema> &
    Partial<CursorPaginationMeta>;
