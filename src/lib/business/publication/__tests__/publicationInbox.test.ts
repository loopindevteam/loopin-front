import {
    filterProductPublicationRequests,
    publicationRequestStatusLabel,
} from '../publicationInbox';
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
    it('filters only product requests and sorts by date desc', () => {
        const requests = filterProductPublicationRequests([
            { ...baseRequest, id_sol_pub: 1, id_tip_sol: 1, pro_id: null },
            { ...baseRequest, id_sol_pub: 2, sol_pub_fec_request: '2026-01-01T10:00:00Z' },
            { ...baseRequest, id_sol_pub: 3, sol_pub_fec_request: '2026-01-03T10:00:00Z' },
        ]);

        expect(requests).toHaveLength(2);
        expect(requests[0]?.id_sol_pub).toBe(3);
    });

    it('maps status label', () => {
        expect(publicationRequestStatusLabel({ ...baseRequest, id_est_sol: 10 })).toBe(
            'En revisión'
        );
        expect(publicationRequestStatusLabel({ ...baseRequest, id_est_sol: 11 })).toBe(
            'Rechazado'
        );
    });
});
