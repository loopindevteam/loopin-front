import { resolveProductPublicationState } from '../resolveProductPublicationState';
import { PRODUCT_PUBLICATION_LABELS } from '../productPublicationCopy';

describe('resolveProductPublicationState', () => {
    it('allows publish for draft active product', () => {
        const result = resolveProductPublicationState({ pro_est: 12, pro_activo: 1 });
        expect(result.label).toBe(PRODUCT_PUBLICATION_LABELS.not_published);
        expect(result.canPublish).toBe(true);
        expect(result.canPublishReason).toBeNull();
    });

    it('allows publish for rejected active product', () => {
        const result = resolveProductPublicationState({ pro_est: 11, pro_activo: 1 });
        expect(result.label).toBe(PRODUCT_PUBLICATION_LABELS.rejected);
        expect(result.canPublish).toBe(true);
    });

    it('blocks publish when under review', () => {
        const result = resolveProductPublicationState({ pro_est: 10, pro_activo: 1 });
        expect(result.label).toBe(PRODUCT_PUBLICATION_LABELS.under_review);
        expect(result.canPublish).toBe(false);
        expect(result.showEditWarning).toBe(true);
    });

    it('blocks publish when already published', () => {
        const result = resolveProductPublicationState({ pro_est: 9, pro_activo: 1 });
        expect(result.label).toBe(PRODUCT_PUBLICATION_LABELS.published);
        expect(result.canPublish).toBe(false);
        expect(result.showEditWarning).toBe(true);
    });

    it('blocks publish when inactive even in draft', () => {
        const result = resolveProductPublicationState({ pro_est: 12, pro_activo: 0 });
        expect(result.canPublish).toBe(false);
        expect(result.canPublishReason).toBeTruthy();
    });

    it('defaults missing pro_est to borrador', () => {
        const result = resolveProductPublicationState({ pro_activo: 1 });
        expect(result.status).toBe('not_published');
        expect(result.canPublish).toBe(true);
    });
});
