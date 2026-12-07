import { ApiDomainError } from '@/types/api/domain-error';
import { COMMERCE_PAGE } from '../commerceCopy';
import { resolveCommerceSaveError } from '../resolveCommerceSaveError';

describe('resolveCommerceSaveError', () => {
    it('recognizes a pending review by code', () => {
        const error = new ApiDomainError({
            code: 'CONFLICT',
            message: 'Ya hay una solicitud en revisión. Esperá a que se resuelva antes de enviar otra.',
            status: 409,
            apiCode: 'PUBLICATION_REQUEST_PENDING',
        });
        expect(resolveCommerceSaveError(error)).toBe(COMMERCE_PAGE.pendingReviewError);
    });

    it('does not recognize a pending review by the text', () => {
        const error = new ApiDomainError({
            code: 'VALIDATION_ERROR',
            message: 'Ya existe una solicitud de revisión en curso.',
            status: 400,
            apiCode: 'BAD_REQUEST',
        });
        expect(resolveCommerceSaveError(error)).toBe('Ya existe una solicitud de revisión en curso.');
    });

    it('does not read the text of a coded error', () => {
        const error = new ApiDomainError({
            code: 'VALIDATION_ERROR',
            message: 'La relación de puntos tiene que ser mayor a 0.',
            status: 422,
            apiCode: 'VALIDATION_ERROR',
        });
        expect(resolveCommerceSaveError(error)).toBe('La relación de puntos tiene que ser mayor a 0.');
    });

    it('uses the catalog text for location codes', () => {
        const error = new ApiDomainError({
            code: 'VALIDATION_ERROR',
            message: 'Marcá de nuevo el punto en el mapa.',
            status: 422,
            apiCode: 'COORDINATES_PAIR_REQUIRED',
        });
        expect(resolveCommerceSaveError(error)).toBe('Marcá de nuevo el punto en el mapa.');
    });

    it('never shows an internal text', () => {
        expect(resolveCommerceSaveError(new Error('Failed to fetch'))).toContain('Revisá tu conexión');
    });

    it('falls back when the error has no message', () => {
        expect(resolveCommerceSaveError('raro')).toBe(COMMERCE_PAGE.saveError);
    });
});
