import {
    adminRequestSubjectLabel,
    canAdminDecideRequest,
    emptyMessageForAdminFilter,
    filterAdminRequests,
    idEstSolForStatusFilter,
    tipSolForScope,
} from '../filterAdminRequests';
import {
    resolveAdminDecisionErrorMessage,
    resolveDecisionPayload,
} from '../resolveDecisionPayload';
import type { PublicationRequest } from '@/types/domain/publication';
import { publicationDecisionRequestSchema } from '@/types/domain/publication';
import { ApiDomainError } from '@/types/api/domain-error';
import { ADMIN_MODERATION_COPY } from '../adminModerationCopy';

const baseRequest = (
    overrides: Partial<PublicationRequest>
): PublicationRequest => ({
    id_sol_pub: 1,
    neg_id: 10,
    suc_id: 20,
    sol_pub_com: null,
    usu_id_request: 'uid',
    usu_id_review: null,
    sol_pub_fec_request: '2026-01-02T10:00:00Z',
    sol_pub_fec_review: null,
    id_tip_sol: 1,
    id_est_sol: 10,
    id_tip_acc: 2,
    pro_id: null,
    sol_pub_content: null,
    sol_pub_com_review_manual: null,
    ...overrides,
});

describe('tipSolForScope', () => {
    it('maps scopes to tip sol', () => {
        expect(tipSolForScope('comercios')).toBe(1);
        expect(tipSolForScope('productos')).toBe(2);
    });
});

describe('idEstSolForStatusFilter', () => {
    it('maps filters to status ids', () => {
        expect(idEstSolForStatusFilter('under_review')).toBe(10);
        expect(idEstSolForStatusFilter('published')).toBe(9);
        expect(idEstSolForStatusFilter('rejected')).toBe(11);
        expect(idEstSolForStatusFilter('not_published')).toBe(12);
        expect(idEstSolForStatusFilter('all')).toBeUndefined();
    });
});

describe('canAdminDecideRequest', () => {
    it('allows decide only while under review', () => {
        expect(canAdminDecideRequest(baseRequest({ id_est_sol: 10 }))).toBe(
            true
        );
        expect(canAdminDecideRequest(baseRequest({ id_est_sol: 9 }))).toBe(
            false
        );
        expect(canAdminDecideRequest(baseRequest({ id_est_sol: 11 }))).toBe(
            false
        );
    });
});

describe('emptyMessageForAdminFilter', () => {
    it('returns under-review hint by default', () => {
        expect(emptyMessageForAdminFilter('comercios', 'under_review')).toBe(
            ADMIN_MODERATION_COPY.comercios.emptyUnderReview
        );
    });

    it('returns all-states empty copy', () => {
        expect(emptyMessageForAdminFilter('productos', 'all')).toBe(
            ADMIN_MODERATION_COPY.productos.emptyAll
        );
    });
});

describe('filterAdminRequests', () => {
    const requests = [
        baseRequest({ id_sol_pub: 1, id_tip_sol: 1, id_est_sol: 10 }),
        baseRequest({
            id_sol_pub: 2,
            id_tip_sol: 2,
            id_est_sol: 10,
            pro_id: 5,
            pro_nom: 'Cafe',
        }),
        baseRequest({ id_sol_pub: 3, id_tip_sol: 1, id_est_sol: 9 }),
    ];

    it('filters by tip sol for comercios', () => {
        expect(
            filterAdminRequests({ requests, scope: 'comercios' }).map(
                (item) => item.id_sol_pub
            )
        ).toEqual([1, 3]);
    });

    it('filters by tip sol for productos', () => {
        expect(
            filterAdminRequests({ requests, scope: 'productos' }).map(
                (item) => item.id_sol_pub
            )
        ).toEqual([2]);
    });
});

describe('adminRequestSubjectLabel', () => {
    it('prefers product name', () => {
        expect(
            adminRequestSubjectLabel(
                baseRequest({ id_tip_sol: 2, pro_id: 9, pro_nom: 'Latte' }),
                'productos'
            )
        ).toBe('Latte');
    });

    it('prefers branch name for commerce', () => {
        expect(
            adminRequestSubjectLabel(
                baseRequest({ suc_nom: 'Centro', neg_nom: 'Loopin' }),
                'comercios'
            )
        ).toBe('Centro');
    });
});

describe('resolveDecisionPayload', () => {
    it('returns empty object without comment', () => {
        expect(resolveDecisionPayload()).toEqual({});
        expect(resolveDecisionPayload({ comment: '   ' })).toEqual({});
    });

    it('returns sol_pub_com when comment present', () => {
        expect(resolveDecisionPayload({ comment: ' Falta info ' })).toEqual({
            sol_pub_com: 'Falta info',
        });
    });

    it('rejects extra fields via schema', () => {
        expect(() =>
            publicationDecisionRequestSchema.parse({
                sol_pub_com: 'ok',
                id_tip_sol: 1,
            })
        ).toThrow();
    });
});

describe('resolveAdminDecisionErrorMessage', () => {
    it('maps PLAN_LIMIT_REACHED without billing CTA', () => {
        const message = resolveAdminDecisionErrorMessage(
            new ApiDomainError({
                message: 'limit',
                status: 409,
                code: 'PLAN_LIMIT_REACHED',
                detail: {
                    code: 'PLAN_LIMIT_REACHED',
                    limite_codigo: 'productos_publicados_max',
                    mensaje: 'Se alcanzo el limite de tu plan',
                },
            })
        );
        expect(message).toBe(ADMIN_MODERATION_COPY.toasts.limit409);
        expect(message).not.toContain('/res/plan');
        expect(message.toLowerCase()).not.toContain('ver plan');
    });

    it('maps feature not available', () => {
        expect(
            resolveAdminDecisionErrorMessage(
                new ApiDomainError({
                    message: 'feature',
                    status: 403,
                    code: 'FEATURE_NOT_INCLUDED',
                    detail: {
                        code: 'PLAN_FEATURE_NOT_AVAILABLE',
                        mensaje: 'no disponible',
                    },
                })
            )
        ).toBe(ADMIN_MODERATION_COPY.toasts.feature403);
    });

    it('shows the reason of a coded conflict instead of the plan limit', () => {
        expect(
            resolveAdminDecisionErrorMessage(
                new ApiDomainError({
                    message: 'Esta solicitud ya fue revisada. Recargá la lista para ver cómo quedó.',
                    status: 409,
                    code: 'CONFLICT',
                    apiCode: 'PUBLICATION_REQUEST_RESOLVED',
                })
            )
        ).toBe('Esta solicitud ya fue revisada. Recargá la lista para ver cómo quedó.');
        // Back anterior: un 409 sin código propio era el límite del plan.
        expect(
            resolveAdminDecisionErrorMessage(
                new ApiDomainError({ message: 'x', status: 409, code: 'CONFLICT' })
            )
        ).toBe(ADMIN_MODERATION_COPY.toasts.limit409);
    });

    it('falls back to domain message', () => {
        expect(
            resolveAdminDecisionErrorMessage(
                new ApiDomainError({
                    message: 'Forbidden',
                    status: 403,
                    code: 'FORBIDDEN',
                })
            )
        ).toBe('Forbidden');
    });
});
