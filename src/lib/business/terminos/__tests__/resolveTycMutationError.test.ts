import { ApiDomainError } from '@/types/api/domain-error';
import {
    isTycMutationError,
    resolveTycMutationMessage,
} from '../resolveTycMutationError';
import { TERMINOS_COPY } from '../terminosCopy';

describe('resolveTycMutationError', () => {
    it('detects TYC_ACCEPTANCE_REQUIRED', () => {
        const error = new ApiDomainError({
            code: 'TYC_ACCEPTANCE_REQUIRED',
            message: 'x',
            status: 403,
        });
        expect(isTycMutationError(error)).toBe(true);
        expect(resolveTycMutationMessage(error)).toBe(TERMINOS_COPY.acceptanceRequired);
    });

    it('detects TYC_VERSION_OUTDATED', () => {
        const error = new ApiDomainError({
            code: 'TYC_VERSION_OUTDATED',
            message: 'x',
            status: 409,
        });
        expect(resolveTycMutationMessage(error)).toBe(TERMINOS_COPY.versionOutdated);
    });

    it('ignores unrelated errors', () => {
        expect(isTycMutationError(new Error('boom'))).toBe(false);
        expect(resolveTycMutationMessage(new Error('boom'))).toBeNull();
    });
});
