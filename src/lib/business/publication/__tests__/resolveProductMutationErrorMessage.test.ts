import { ApiDomainError } from '@/types/api/domain-error';
import { resolveProductMutationErrorMessage } from '../resolveProductMutationErrorMessage';
import { PRODUCT_PUBLICATION_REASONS } from '../productPublicationCopy';
import { IMAGE_MODERATION_COPY } from '@/lib/business/images/imageModerationCopy';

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

    it('shows the reason of a coded conflict', () => {
        expect(
            resolveProductMutationErrorMessage(
                new ApiDomainError({
                    code: 'CONFLICT',
                    message: 'El producto está en revisión. Esperá a que se resuelva para modificarlo.',
                    status: 409,
                    apiCode: 'PRODUCT_UNDER_REVIEW',
                })
            )
        ).toBe('El producto está en revisión. Esperá a que se resuelva para modificarlo.');
    });

    it('maps image content rejected by typed code', () => {
        expect(
            resolveProductMutationErrorMessage(
                new ApiDomainError({
                    code: 'IMAGE_CONTENT_REJECTED',
                    message: 'backend message',
                    status: 422,
                })
            )
        ).toBe(IMAGE_MODERATION_COPY.contentRejected);
    });

    it('maps image moderation unavailable by typed code', () => {
        expect(
            resolveProductMutationErrorMessage(
                new ApiDomainError({
                    code: 'IMAGE_MODERATION_UNAVAILABLE',
                    message: 'backend message',
                    status: 503,
                })
            )
        ).toBe(IMAGE_MODERATION_COPY.unavailable);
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
