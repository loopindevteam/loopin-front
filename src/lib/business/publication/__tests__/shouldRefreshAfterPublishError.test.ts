import { ApiDomainError } from '@/types/api/domain-error';
import { shouldRefreshAfterPublishError } from '../shouldRefreshAfterPublishError';

function domainError(status: number, apiCode: string | null): ApiDomainError {
    return new ApiDomainError({ code: 'CONFLICT', message: 'x', status, apiCode });
}

describe('shouldRefreshAfterPublishError', () => {
    it('refreshes when the product changed state behind the table', () => {
        for (const code of [
            'PRODUCT_NOT_FOUND',
            'PRODUCT_INACTIVE',
            'PRODUCT_ALREADY_PUBLISHED',
            'PRODUCT_UNDER_REVIEW',
            'PUBLICATION_REQUEST_PENDING',
        ]) {
            expect(shouldRefreshAfterPublishError(domainError(409, code))).toBe(true);
        }
    });

    it('keeps refreshing on a 400 without code from a previous back', () => {
        expect(shouldRefreshAfterPublishError(domainError(400, null))).toBe(true);
        expect(shouldRefreshAfterPublishError(domainError(400, 'BAD_REQUEST'))).toBe(true);
    });

    it('does not refresh for unrelated errors', () => {
        expect(shouldRefreshAfterPublishError(domainError(409, 'PLAN_LIMIT_REACHED'))).toBe(false);
        expect(shouldRefreshAfterPublishError(domainError(400, 'IMAGE_INVALID'))).toBe(false);
        expect(shouldRefreshAfterPublishError(new Error('x'))).toBe(false);
    });
});
