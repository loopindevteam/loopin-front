import { PRODUCT_PUBLICATION_LABELS } from '../productPublicationCopy';
import { publicationStatusSchema } from '@/types/domain/publication';

describe('productPublicationCopy', () => {
    it('defines a label for every publication status', () => {
        for (const status of publicationStatusSchema.options) {
            expect(PRODUCT_PUBLICATION_LABELS[status]).toBeTruthy();
        }
    });
});
