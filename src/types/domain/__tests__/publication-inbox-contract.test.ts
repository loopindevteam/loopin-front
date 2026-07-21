import {
    publicationMessageResponseSchema,
    publicationRequestSchema,
    publicationRequestsResponseSchema,
} from '@/types/domain/publication';

describe('publication inbox contracts', () => {
    it('accepts create-solicitud response with data payload', () => {
        const result = publicationMessageResponseSchema.parse({
            mensaje: 'Solicitud de publicacion generada exitosamente',
            data: {
                id_sol_pub: 99,
                neg_id: 10,
                suc_id: 1,
                id_tip_sol: 1,
                id_est_sol: 10,
            },
        });

        expect(result.data?.id_sol_pub).toBe(99);
        expect(result.data?.id_est_sol).toBe(10);
    });

    it('accepts approve/reject response with only mensaje', () => {
        const result = publicationMessageResponseSchema.parse({
            mensaje: 'Solicitud de publicacion aprobada exitosamente',
        });

        expect(result.mensaje).toContain('aprobada');
        expect(result.data).toBeUndefined();
    });

    it('accepts enriched paginated response', () => {
        const result = publicationRequestsResponseSchema.parse({
            mensaje: 'ok',
            solicitudes: [
                {
                    id_sol_pub: 456,
                    neg_id: 10,
                    suc_id: 1,
                    pro_id: 123,
                    id_tip_sol: 2,
                    id_est_sol: 10,
                    id_tip_acc: 2,
                    sol_pub_content: 'Cafe',
                    sol_pub_com: null,
                    sol_pub_com_review_manual: 'Revisar manual',
                    usu_id_request: 'uid',
                    usu_id_review: null,
                    sol_pub_fec_request: '2026-07-13T12:00:00Z',
                    sol_pub_fec_review: null,
                    neg_nom: 'Loopin Cafe SA',
                    suc_nom: 'Sucursal Centro',
                    pro_nom: 'Cafe americano',
                    requiere_revision_manual: true,
                },
            ],
            paginacion: {
                siguiente_cursor: 456,
                limite: 20,
                hay_mas: false,
            },
        });

        expect(result.solicitudes[0].pro_nom).toBe('Cafe americano');
        expect(result.solicitudes[0].requiere_revision_manual).toBe(true);
        expect(result.paginacion?.hay_mas).toBe(false);
    });

    it('rejects unknown fields on request item', () => {
        expect(() =>
            publicationRequestSchema.parse({
                id_sol_pub: 1,
                neg_id: 1,
                suc_id: 1,
                sol_pub_com: null,
                usu_id_request: null,
                usu_id_review: null,
                sol_pub_fec_request: null,
                sol_pub_fec_review: null,
                id_tip_sol: 1,
                id_est_sol: 10,
                id_tip_acc: 1,
                pro_id: null,
                sol_pub_content: null,
                sol_pub_com_review_manual: null,
                extra: true,
            })
        ).toThrow();
    });
});
