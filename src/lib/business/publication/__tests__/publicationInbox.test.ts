import {
    formatPublicationInboxDate,
    formatPublicationInboxDateLine,
    filterProductPublicationRequests,
    isPublicationInboxPending,
    partitionPublicationInbox,
    publicationRequestInboxDateLine,
    publicationRequestReviewComment,
    publicationRequestSubjectLabel,
    publicationRequestStatusLabel,
    publicationRequestTypeLabel,
    sanitizePublicationReviewComment,
    sortPublicationRequests,
} from '../publicationInbox';
import { PUBLICATION_STATUS_LABELS } from '../productPublicationCopy';
import type { PublicationRequest } from '@/types/domain/publication';

const baseRequest: PublicationRequest = {
    id_sol_pub: 1,
    neg_id: 1,
    suc_id: 1,
    sol_pub_com: null,
    usu_id_request: 'uid',
    usu_id_review: null,
    sol_pub_fec_request: '2026-01-02T10:00:00Z',
    sol_pub_fec_review: null,
    id_tip_sol: 2,
    id_est_sol: 10,
    id_tip_acc: 2,
    pro_id: 5,
    sol_pub_content: null,
    sol_pub_com_review_manual: null,
};

describe('publicationInbox', () => {
    it('sorts requests by date desc', () => {
        const requests = sortPublicationRequests([
            { ...baseRequest, id_sol_pub: 1, id_tip_sol: 1, pro_id: null, sol_pub_fec_request: '2026-01-01T10:00:00Z' },
            { ...baseRequest, id_sol_pub: 2, sol_pub_fec_request: '2026-01-01T10:00:00Z' },
            { ...baseRequest, id_sol_pub: 3, sol_pub_fec_request: '2026-01-03T10:00:00Z' },
        ]);

        expect(requests).toHaveLength(3);
        expect(requests[0]?.id_sol_pub).toBe(3);
    });

    it('filters product inbox to exclude commerce requests', () => {
        const filtered = filterProductPublicationRequests([
            { ...baseRequest, id_sol_pub: 1, id_tip_sol: 1, pro_id: null },
            { ...baseRequest, id_sol_pub: 2, id_tip_sol: 2, pro_id: 5 },
            { ...baseRequest, id_sol_pub: 3, id_tip_sol: 1, pro_id: null },
        ]);

        expect(filtered.map((item) => item.id_sol_pub)).toEqual([2]);
        expect(filtered.every((item) => item.id_tip_sol === 2)).toBe(true);
    });

    it('maps status label', () => {
        expect(publicationRequestStatusLabel({ ...baseRequest, id_est_sol: 10 })).toBe(
            PUBLICATION_STATUS_LABELS.under_review
        );
        expect(publicationRequestStatusLabel({ ...baseRequest, id_est_sol: 11 })).toBe(
            PUBLICATION_STATUS_LABELS.rejected
        );
        expect(publicationRequestStatusLabel({ ...baseRequest, id_est_sol: 9 })).toBe(
            PUBLICATION_STATUS_LABELS.published
        );
    });

    it('hides auto-moderation status comments and keeps reject motives', () => {
        expect(sanitizePublicationReviewComment('Estado: APROBADO')).toBeNull();
        expect(
            sanitizePublicationReviewComment(
                'Estado: RECHAZADO. Motivo: Contenido inapropiado'
            )
        ).toBe('Contenido inapropiado');
        expect(sanitizePublicationReviewComment('Falta foto del local')).toBe(
            'Falta foto del local'
        );

        expect(
            publicationRequestReviewComment({
                ...baseRequest,
                sol_pub_com: 'Estado: APROBADO',
                sol_pub_com_review_manual: null,
            })
        ).toBeNull();
    });

    it('maps type label', () => {
        expect(publicationRequestTypeLabel(baseRequest)).toBe('Producto');
        expect(
            publicationRequestTypeLabel({ ...baseRequest, id_tip_sol: 1, pro_id: null })
        ).toBe('Comercio');
    });

    it('formats inbox date as weekday day month and HH:mm', () => {
        const parts = formatPublicationInboxDate('2026-07-14T15:25:05Z');
        expect(parts).not.toBeNull();
        expect(parts!.dateLabel).toMatch(/^[A-ZÁÉÍÓÚÑ]/);
        expect(parts!.dateLabel.toLowerCase()).toContain('de julio');
        expect(parts!.timeLabel).toMatch(/^\d{2}:\d{2}$/);
        expect(formatPublicationInboxDateLine('2026-07-14T15:25:05Z')).toContain(' · ');
        expect(formatPublicationInboxDate(null)).toBeNull();
    });

    it('partitions pending vs history with pending first priority', () => {
        const published = {
            ...baseRequest,
            id_sol_pub: 1,
            id_est_sol: 9 as const,
            sol_pub_fec_request: '2026-01-03T10:00:00Z',
            sol_pub_fec_review: '2026-01-03T11:00:00Z',
        };
        const underReview = {
            ...baseRequest,
            id_sol_pub: 2,
            id_est_sol: 10 as const,
            sol_pub_fec_request: '2026-01-01T10:00:00Z',
        };
        const rejected = {
            ...baseRequest,
            id_sol_pub: 3,
            id_est_sol: 11 as const,
            sol_pub_fec_request: '2026-01-02T10:00:00Z',
        };

        expect(isPublicationInboxPending(underReview)).toBe(true);
        expect(isPublicationInboxPending(rejected)).toBe(true);
        expect(isPublicationInboxPending(published)).toBe(false);

        const { pending, history } = partitionPublicationInbox([
            published,
            underReview,
            rejected,
        ]);

        expect(pending.map((item) => item.id_sol_pub)).toEqual([3, 2]);
        expect(history.map((item) => item.id_sol_pub)).toEqual([1]);
        expect(publicationRequestInboxDateLine(published, 'history')).toContain(' · ');
    });
});
