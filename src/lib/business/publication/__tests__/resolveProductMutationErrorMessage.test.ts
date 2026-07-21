import { ApiDomainError } from '@/types/api/domain-error';
import { resolveProductMutationErrorMessage } from '../resolveProductMutationErrorMessage';
import { PRODUCT_PUBLICATION_REASONS } from '../productPublicationCopy';

describe('resolveProductMutationErrorMessage', () => {
    it('maps body size limit errors to a friendly message', () => {
        expect(
            resolveProductMutationErrorMessage(
                new Error(
                    'Body exceeded 1 MB limit.\nTo configure the body size limit for Server Actions, see: https://nextjs.org/docs'
                )
            )
        ).toBe(PRODUCT_PUBLICATION_REASONS.imageTooLarge);
    });

    it('maps conflict domain errors', () => {
        expect(
            resolveProductMutationErrorMessage(
                new ApiDomainError({
                    code: 'CONFLICT',
                    message: 'Conflict',
                    status: 409,
                })
            )
        ).toBe(PRODUCT_PUBLICATION_REASONS.editConflict);
    });

    it('keeps other error messages', () => {
        expect(resolveProductMutationErrorMessage(new Error('Stock inválido'))).toBe(
            'Stock inválido'
        );
    });

    it('falls back when message is missing', () => {
        expect(resolveProductMutationErrorMessage({})).toBe(
            PRODUCT_PUBLICATION_REASONS.mutationFailed
        );
    });
});
