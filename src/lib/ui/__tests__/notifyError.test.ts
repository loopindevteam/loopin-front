import toast from 'react-hot-toast';
import { errorMessageOf, notifyError } from '../notifyError';
import { ApiDomainError, INVALID_RESPONSE_MESSAGE } from '@/types/api/domain-error';
import { parseContract } from '@/api/contract';
import { z } from 'zod';

jest.mock('react-hot-toast', () => ({ __esModule: true, default: { error: jest.fn() } }));
jest.mock('@/utils/logger', () => ({ logger: { error: jest.fn() } }));

const FALLBACK = 'No pudimos actualizar la tabla. Intentá de nuevo en unos minutos.';

describe('errorMessageOf', () => {
    it('uses the message of an API error, a text or an ActionResult error', () => {
        expect(errorMessageOf(new Error('Ya canjeaste este cupón.'), FALLBACK)).toBe(
            'Ya canjeaste este cupón.'
        );
        expect(errorMessageOf({ code: 'CONFLICT', message: 'El código ya existe.' }, FALLBACK)).toBe(
            'El código ya existe.'
        );
    });

    it('replaces connection failures and unreadable errors', () => {
        expect(errorMessageOf(new Error('Network error: Failed to fetch'), FALLBACK)).toContain(
            'Revisá tu conexión'
        );
        expect(errorMessageOf(undefined, FALLBACK)).toBe(FALLBACK);
        expect(errorMessageOf({ message: 42 }, FALLBACK)).toBe(FALLBACK);
    });

    it('does not show the endpoint of a response out of contract', () => {
        let error: unknown;
        try {
            parseContract(z.object({ data: z.string() }), {}, 'GET /productos');
        } catch (caught) {
            error = caught;
        }
        expect(error).toBeInstanceOf(ApiDomainError);
        expect(errorMessageOf(error, FALLBACK)).toBe(INVALID_RESPONSE_MESSAGE);
        expect((error as ApiDomainError).detail).toEqual({ context: 'GET /productos' });
    });
});

describe('notifyError', () => {
    it('shows the reason in an error toast and returns it', () => {
        const message = notifyError(new Error('Tu sesión venció. Iniciá sesión de nuevo.'), FALLBACK, {
            id: 'save',
        });
        expect(message).toBe('Tu sesión venció. Iniciá sesión de nuevo.');
        expect(toast.error).toHaveBeenCalledWith(message, { id: 'save', duration: 6000 });
    });
});
