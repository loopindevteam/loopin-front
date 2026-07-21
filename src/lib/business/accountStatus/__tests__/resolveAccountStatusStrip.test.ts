import {
    pickPrimaryAccountStatus,
    resolveAccountStatusStrip,
    resolveCommercePublicationState,
} from '../resolveAccountStatusStrip';
import type { PublicationRequest } from '@/types/domain/publication';
import type { PlanContext } from '@/lib/business/plan/buildPlanContext';

const baseRequest = (overrides: Partial<PublicationRequest>): PublicationRequest => ({
    id_sol_pub: 1,
    neg_id: 1,
    suc_id: 1,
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

const planContext = (overrides: Partial<PlanContext> = {}): PlanContext => ({
    planCode: 'plan',
    planName: 'Plan',
    source: 'free_plan',
    isFreePlan: true,
    hasPaidAccess: false,
    isCompliant: true,
    isSuspended: false,
    exceededLimits: [],
    currentPlanLimits: {},
    canManageBilling: true,
    ...overrides,
});

describe('resolveCommercePublicationState', () => {
    it('prefers open under_review request over stale suc_est', () => {
        expect(
            resolveCommercePublicationState({
                sucEst: 9,
                publicationRequests: [
                    baseRequest({ id_est_sol: 10, sol_pub_fec_request: '2026-01-04' }),
                ],
            })
        ).toBe('under_review');
    });

    it('uses suc_est when there is no open under_review request', () => {
        expect(
            resolveCommercePublicationState({
                sucEst: 12,
                publicationRequests: [
                    baseRequest({ id_est_sol: 9, sol_pub_fec_request: '2026-01-04' }),
                ],
            })
        ).toBe('not_published');
    });

    it('returns under_review from suc_est', () => {
        expect(resolveCommercePublicationState({ sucEst: 10 })).toBe('under_review');
    });

    it('returns published from suc_est', () => {
        expect(resolveCommercePublicationState({ sucEst: 9 })).toBe('published');
    });

    it('falls back to open commerce request when suc_est missing', () => {
        expect(
            resolveCommercePublicationState({
                publicationRequests: [
                    baseRequest({ id_est_sol: 9, sol_pub_fec_request: '2026-01-01' }),
                    baseRequest({ id_est_sol: 10, sol_pub_fec_request: '2026-01-03' }),
                ],
            })
        ).toBe('under_review');
    });

    it('returns rejected from latest resolved commerce request', () => {
        expect(
            resolveCommercePublicationState([
                baseRequest({ id_est_sol: 11, sol_pub_fec_request: '2026-01-04' }),
            ])
        ).toBe('rejected');
    });

    it('returns unknown when no suc_est and no commerce requests', () => {
        expect(resolveCommercePublicationState([])).toBe('unknown');
    });
});

describe('resolveAccountStatusStrip', () => {
    it('prioritizes suspended billing over commerce', () => {
        const items = resolveAccountStatusStrip({
            publicationRequests: [],
            planContext: planContext({ isSuspended: true }),
            sucEst: 10,
        });
        expect(pickPrimaryAccountStatus(items)?.id).toBe('billing-suspended');
    });

    it('shows commerce under_review with link to config', () => {
        const items = resolveAccountStatusStrip({
            publicationRequests: [],
            planContext: planContext(),
            sucEst: 10,
        });
        const primary = pickPrimaryAccountStatus(items);
        expect(primary?.id).toBe('commerce-under-review');
        expect(primary?.cta?.href).toBe(
            '/res/config#commerce-publication-status'
        );
        expect(primary?.cta?.label).toBe('Ver solicitud');
    });

    it('shows commerce not_published from suc_est without requests', () => {
        const items = resolveAccountStatusStrip({
            publicationRequests: [],
            planContext: planContext(),
            sucEst: 12,
        });
        const primary = pickPrimaryAccountStatus(items);
        expect(primary?.id).toBe('commerce-not-published');
        expect(primary?.cta?.action).toBe('republish_commerce');
    });

    it('shows commerce rejected with republish CTA', () => {
        const items = resolveAccountStatusStrip({
            publicationRequests: [baseRequest({ id_est_sol: 11 })],
            planContext: planContext(),
            sucEst: 11,
        });
        const primary = pickPrimaryAccountStatus(items);
        expect(primary?.id).toBe('commerce-rejected');
        expect(primary?.cta?.action).toBe('republish_commerce');
    });

    it('shows not compliant billing', () => {
        const items = resolveAccountStatusStrip({
            publicationRequests: [],
            planContext: planContext({ isCompliant: false }),
            sucEst: 9,
        });
        expect(pickPrimaryAccountStatus(items)?.id).toBe('billing-not-compliant');
    });

    it('hides commerce row when published', () => {
        const items = resolveAccountStatusStrip({
            publicationRequests: [],
            planContext: planContext(),
            sucEst: 9,
        });
        expect(items.some((item) => item.kind === 'commerce_publication')).toBe(
            false
        );
    });
});
